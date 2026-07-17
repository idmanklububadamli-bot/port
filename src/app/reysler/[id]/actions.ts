"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { buraxilisStatusu } from "@/lib/queries";
import { yukTesnifati, GEMI_MAX_CEKI, GEMI_MAX_UZUNLUQ, type Merhele } from "@/lib/domain";
import { telebIcaze, statusYaz, IcazeXetasi } from "@/lib/auth-guard";
import { getSessionUser } from "@/lib/auth-user";
import { keceBiler, sonrakiMerhele, type Istiqamet } from "@/lib/workflow";

const n = (fd: FormData, k: string) => Number(fd.get(k)) || 0;
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

// ===========================================================================
// ÖDƏNİŞ (maliyyə) — hamısı atomik (audit #3: cüt-klik cüt-debit qarşısı alınır)
// ===========================================================================

/** SEÇİM 1 — nağd/fərdi ödəniş: körpü ODENILIB. Əvvəl borc idisə balansı ATOMİK geri qaytar. */
export async function odenisEt(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  await telebIcaze("odenis:qebul");
  await prisma.$transaction(async (tx) => {
    const k = await tx.odenis.findFirst({ where: { tirId, novu: "KORPU" } });
    if (!k) return;
    if (k.status === "BORC") {
      // Borcdan çıxır → yalnız statusu həqiqətən dəyişdiyimiz halda balansı geri qaytar.
      const upd = await tx.odenis.updateMany({ where: { id: k.id, status: "BORC" }, data: { status: "ODENILIB", tarix: new Date() } });
      if (upd.count === 1) {
        const tir = await tx.tir.findUnique({ where: { id: tirId } });
        if (tir) await tx.firma.update({ where: { id: tir.firmaId }, data: { balans: { increment: tir.korpuPulu } } });
      }
    } else {
      await tx.odenis.update({ where: { id: k.id }, data: { status: "ODENILIB", tarix: new Date() } });
    }
  });
  revalidatePath(`/reysler/${reysId}`);
}

/** SEÇİM 2 — broker borcu: körpü BORC + məbləğ firma balansına ATOMİK borc yazılır. */
export async function borcaYaz(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  await telebIcaze("odenis:qebul");
  await prisma.$transaction(async (tx) => {
    const tir = await tx.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
    const k = tir?.odenisler.find((o) => o.novu === "KORPU");
    if (!tir || !k) return;
    // Guard statusun içindədir → ikinci (cüt-klik) çağırış 0 sətir yeniləyir, balans toxunulmur.
    const upd = await tx.odenis.updateMany({ where: { id: k.id, status: { not: "BORC" } }, data: { status: "BORC" } });
    if (upd.count === 1) {
      await tx.firma.update({ where: { id: tir.firmaId }, data: { balans: { decrement: tir.korpuPulu } } });
    }
  });
  revalidatePath(`/reysler/${reysId}`);
}

// ===========================================================================
// GƏMİYƏ YÜKLƏMƏ (boarding) — rol + state-machine + kapasitə (audit #1,#2)
// ===========================================================================

/** Gəmiyə yüklə — rol yoxlanır, ödəniş şərt, kapasitə TRANSACTION daxilində (TOCTOU yox). */
export async function gemiyeYukle(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  const user = await telebIcaze("yukleme:emeliyyat");
  await prisma.$transaction(
    async (tx) => {
      const tir = await tx.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
      if (!tir) throw new Error("Tır tapılmadı");

      // Ödəniş şərti: körpü ödənilib və ya borca yazılıb.
      const k = tir.odenisler.find((o) => o.novu === "KORPU");
      if (!(k?.status === "ODENILIB" || k?.status === "BORC")) {
        throw new Error("Əvvəlcə ödəniş edilməli və ya broker borcuna yazılmalıdır.");
      }

      // State-machine: yalnız NÖVBƏDƏN gəmiyə (mərhələ atlana bilməz).
      const from = tir.merhele as Merhele;
      const kec = keceBiler(from, "GETDI", user.rol, "GEDEN");
      if (!kec.olar) throw new Error(kec.sebeb ?? "Yükləmə keçidi mümkün deyil.");

      // Gəmi tutumu — aşılarsa gəmi bata bilər. Cəm TRANSACTION daxilində oxunur → yarış yox.
      const movcud = await tx.tir.aggregate({ where: { reysId, merhele: "GETDI" }, _sum: { uzunluq: true, ceki: true } });
      const yeniUz = (movcud._sum.uzunluq ?? 0) + (tir.uzunluq ?? 0);
      const yeniCeki = (movcud._sum.ceki ?? 0) + (tir.ceki ?? 0);
      if (yeniUz > GEMI_MAX_UZUNLUQ) throw new Error(`Gəmi uzunluq limiti (${GEMI_MAX_UZUNLUQ} m) aşılır — bu tır yüklənə bilməz!`);
      if (yeniCeki > GEMI_MAX_CEKI) throw new Error(`Gəmi çəki limiti (${GEMI_MAX_CEKI} t) aşılır — gəmi bata bilər, yüklənə bilməz!`);

      await tx.tir.update({ where: { id: tirId }, data: { reysId, merhele: "GETDI" } });
      await statusYaz({ tirId, merhele: "GETDI", onceki: from, user, qeyd: "Gəmiyə yükləndi" }, tx);
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
  revalidatePath(`/reysler/${reysId}`);
  revalidatePath("/reysler");
}

/** Yükləməni geri al (GETDI → NÖVBƏDƏ). Borc idisə balansı ATOMİK geri qaytar. */
export async function teyinCixar(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  const user = await telebIcaze("yukleme:emeliyyat");
  await prisma.$transaction(async (tx) => {
    const tir = await tx.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
    if (!tir) return;
    const k = tir.odenisler.find((o) => o.novu === "KORPU");
    if (k?.status === "BORC") {
      const upd = await tx.odenis.updateMany({ where: { id: k.id, status: "BORC" }, data: { status: "ODENILMEYIB" } });
      if (upd.count === 1) await tx.firma.update({ where: { id: tir.firmaId }, data: { balans: { increment: tir.korpuPulu } } });
    }
    await tx.tir.update({ where: { id: tirId }, data: { reysId: null, merhele: "NOVBEDE" } });
    await statusYaz({ tirId, merhele: "NOVBEDE", onceki: "GETDI", user, qeyd: "Yükləmə geri alındı" }, tx);
  });
  revalidatePath(`/reysler/${reysId}`);
  revalidatePath("/reysler");
}

// ===========================================================================
// ÇOXŞÖBƏLİ AXIN — generic mərhələ irəlilətmə (Gəldi→Gömrük→Park→Terminal→Növbə)
// ===========================================================================

/** Tırı axının NÖVBƏTİ mərhələsinə keçir — rol keçidə uyğundursa (state-machine). */
export async function merheleIrelilet(fd: FormData) {
  const tirId = s(fd, "tirId");
  const user = await getSessionUser();
  if (!user) throw new IcazeXetasi("Giriş edilməyib.");

  const tir = await prisma.tir.findUnique({ where: { id: tirId }, include: { reys: true } });
  if (!tir) throw new Error("Tır tapılmadı");
  const istiqamet: Istiqamet = tir.reys?.istiqamet === "GELEN" ? "GELEN" : "GEDEN";
  const from = tir.merhele as Merhele;
  const to = sonrakiMerhele(from, istiqamet);
  if (!to) throw new Error("Bu mərhələdən irəli keçid yoxdur.");
  if (to === "GETDI") throw new Error("Gəmiyə yükləmə / buraxılış xüsusi əməliyyatla edilir.");

  const kec = keceBiler(from, to, user.rol, istiqamet);
  if (!kec.olar) throw new IcazeXetasi(kec.sebeb ?? "Keçid mümkün deyil.");

  const opts = to === "NOVBEDE" ? { isolationLevel: Prisma.TransactionIsolationLevel.Serializable } : undefined;
  await prisma.$transaction(async (tx) => {
    let novbeYeri: number | null = tir.novbeYeri;
    let parkYeri: string | null = tir.parkYeri;
    if (to === "NOVBEDE") {
      const mx = await tx.tir.aggregate({ where: { merhele: "NOVBEDE" }, _max: { novbeYeri: true } });
      novbeYeri = (mx._max.novbeYeri ?? 0) + 1; // atomik (Serializable) → dublikat yox
    }
    if (to === "PARKOVKA" && !parkYeri) {
      const park = s(fd, "parkYeri");
      parkYeri = park || null;
    }
    await tx.tir.update({ where: { id: tirId }, data: { merhele: to, novbeYeri, parkYeri } });
    await statusYaz({ tirId, merhele: to, onceki: from, user, qeyd: kec.ad }, tx);
  }, opts);

  revalidatePath("/emeliyyat");
  revalidatePath("/novbe");
  if (tir.reysId) revalidatePath(`/reysler/${tir.reysId}`);
}

// ===========================================================================
// GƏLƏN GƏMİ (buraxılış) — məlumat kassadan alınıb daxil edilir
// ===========================================================================

/** Kassadan gələn maşını sistemə əlavə et (gəmi + körpü + park pulu daxil). */
export async function gelenMasinElaveEt(fd: FormData) {
  const reysId = s(fd, "reysId");
  const firmaId = s(fd, "firmaId");
  const yuk = s(fd, "yuk");
  const user = await telebIcaze("buraxilis:emeliyyat");
  if (!s(fd, "nisan")) throw new Error("Nişan boş ola bilməz");
  if (!firmaId) throw new Error("Firma seçilməlidir");

  const gemiPulu = n(fd, "gemiPulu");
  const korpuPulu = n(fd, "korpuPulu");
  const parkPulu = n(fd, "parkPulu");
  const cekiKg = n(fd, "ceki"); // kassadan çəki (kg) — gəmi tutumu üçün

  await prisma.$transaction(async (tx) => {
    const tir = await tx.tir.create({
      data: {
        nisan: s(fd, "nisan"),
        qosquNisan: s(fd, "qosquNisan") || null,
        firmaId,
        brokerId: s(fd, "brokerId") || null,
        yuk: yuk || "—",
        teyinat: "Ələt",
        tesnifat: yukTesnifati(yuk || ""),
        merhele: "PARKOVKA", // parkda, buraxılış gözləyir
        gelisVaxti: new Date(),
        reysId,
        korpuNovu: "tir",
        korpuPulu,
        ceki: cekiKg > 0 ? Math.round((cekiKg / 1000) * 1000) / 1000 : null,
      },
    });

    // Kassadan gələn ödənişlər (yalnız məbləği olanlar).
    const odenisler = [
      { novu: "GEMI_DASIMA", mebleg: gemiPulu },
      { novu: "KORPU", mebleg: korpuPulu },
      { novu: "PARK", mebleg: parkPulu },
    ].filter((o) => o.mebleg > 0);
    for (const o of odenisler) {
      await tx.odenis.create({
        data: { tirId: tir.id, firmaId, novu: o.novu, mebleg: o.mebleg, status: "ODENILMEYIB", qaimeNo: `QN-${tir.nisan}-${o.novu}` },
      });
    }
    await statusYaz({ tirId: tir.id, merhele: "PARKOVKA", onceki: null, user, qeyd: "Gələn maşın qeydə alındı" }, tx);
  });

  revalidatePath(`/reysler/${reysId}`);
}

/** Bütün ödənişləri nağd ödə (ODENILIB) — atomik. Əvvəl borc olanların balansını geri qaytar. */
export async function hamisiniOde(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  await telebIcaze("odenis:qebul");
  await prisma.$transaction(async (tx) => {
    const tir = await tx.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
    if (!tir) return;
    const borcMebleg = tir.odenisler.filter((o) => o.status === "BORC").reduce((x, o) => x + o.mebleg, 0);
    const geri = await tx.odenis.updateMany({ where: { tirId, status: "BORC" }, data: { status: "ODENILIB", tarix: new Date() } });
    if (geri.count > 0 && borcMebleg > 0) await tx.firma.update({ where: { id: tir.firmaId }, data: { balans: { increment: borcMebleg } } });
    await tx.odenis.updateMany({ where: { tirId, status: { not: "ODENILIB" } }, data: { status: "ODENILIB", tarix: new Date() } });
  });
  revalidatePath(`/reysler/${reysId}`);
}

/** Bütün ödənişləri broker borcuna yaz (BORC + firma balansına borc) — atomik. */
export async function hamisiniBorcaYaz(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  await telebIcaze("odenis:qebul");
  await prisma.$transaction(async (tx) => {
    const tir = await tx.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
    if (!tir) return;
    const yeniBorc = tir.odenisler.filter((o) => o.status !== "BORC").reduce((x, o) => x + o.mebleg, 0);
    const upd = await tx.odenis.updateMany({ where: { tirId, status: { not: "BORC" } }, data: { status: "BORC" } });
    if (upd.count > 0 && yeniBorc > 0) await tx.firma.update({ where: { id: tir.firmaId }, data: { balans: { decrement: yeniBorc } } });
  });
  revalidatePath(`/reysler/${reysId}`);
}

/** Park ərazisindən buraxılışa icazə ver (PARKOVKA → GETDI) — rol + bütün ödənişlər yekun. */
export async function buraxilisIcaze(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  const user = await telebIcaze("buraxilis:emeliyyat");
  await prisma.$transaction(async (tx) => {
    const tir = await tx.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
    if (!tir) throw new Error("Maşın tapılmadı");
    if (!buraxilisStatusu(tir).eligible) throw new Error("Bütün ödənişlər (gəmi, körpü, park) yekunlaşmalıdır.");
    const from = tir.merhele as Merhele;
    const kec = keceBiler(from, "GETDI", user.rol, "GELEN");
    if (!kec.olar) throw new Error(kec.sebeb ?? "Buraxılış keçidi mümkün deyil.");
    await tx.tir.update({ where: { id: tirId }, data: { merhele: "GETDI" } });
    await statusYaz({ tirId, merhele: "GETDI", onceki: from, user, qeyd: "Buraxılışa icazə verildi" }, tx);
  });
  revalidatePath(`/reysler/${reysId}`);
}
