"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { buraxilisStatusu } from "@/lib/queries";
import { yukTesnifati, GEMI_MAX_CEKI, GEMI_MAX_UZUNLUQ } from "@/lib/domain";

function korpuOdenisi(tirId: string) {
  return prisma.odenis.findFirst({ where: { tirId, novu: "KORPU" } });
}

/** SEÇİM 1 — nağd/fərdi ödəniş: körpü ODENILIB. Əvvəl borc idisə balansı geri qaytar. */
export async function odenisEt(fd: FormData) {
  const tirId = String(fd.get("tirId"));
  const reysId = String(fd.get("reysId"));
  const k = await korpuOdenisi(tirId);
  if (k?.status === "BORC") {
    const tir = await prisma.tir.findUnique({ where: { id: tirId } });
    if (tir) await prisma.firma.update({ where: { id: tir.firmaId }, data: { balans: { increment: tir.korpuPulu } } });
  }
  if (k) await prisma.odenis.update({ where: { id: k.id }, data: { status: "ODENILIB", tarix: new Date() } });
  revalidatePath(`/reysler/${reysId}`);
}

/** SEÇİM 2 — broker borcu: körpü BORC + məbləğ firma balansına borc yazılır. */
export async function borcaYaz(fd: FormData) {
  const tirId = String(fd.get("tirId"));
  const reysId = String(fd.get("reysId"));
  const tir = await prisma.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
  const k = tir?.odenisler.find((o) => o.novu === "KORPU");
  if (tir && k && k.status !== "BORC") {
    await prisma.firma.update({ where: { id: tir.firmaId }, data: { balans: { decrement: tir.korpuPulu } } });
    await prisma.odenis.update({ where: { id: k.id }, data: { status: "BORC" } });
  }
  revalidatePath(`/reysler/${reysId}`);
}

/** Gəmiyə yüklə — yalnız ödəniş yekunlaşdıqda (ödənilib və ya borca yazılıb). */
export async function gemiyeYukle(fd: FormData) {
  const tirId = String(fd.get("tirId"));
  const reysId = String(fd.get("reysId"));
  const k = await korpuOdenisi(tirId);
  if (!(k?.status === "ODENILIB" || k?.status === "BORC")) {
    throw new Error("Əvvəlcə ödəniş edilməli və ya broker borcuna yazılmalıdır.");
  }

  // ⚠️ Gəmi tutumu limiti — aşılarsa gəmi bata bilər.
  const tir = await prisma.tir.findUnique({ where: { id: tirId } });
  const movcud = await prisma.tir.aggregate({ where: { reysId, merhele: "GETDI" }, _sum: { uzunluq: true, ceki: true } });
  const yeniUz = (movcud._sum.uzunluq ?? 0) + (tir?.uzunluq ?? 0);
  const yeniCeki = (movcud._sum.ceki ?? 0) + (tir?.ceki ?? 0);
  if (yeniUz > GEMI_MAX_UZUNLUQ) throw new Error(`Gəmi uzunluq limiti (${GEMI_MAX_UZUNLUQ} m) aşılır — bu tır yüklənə bilməz!`);
  if (yeniCeki > GEMI_MAX_CEKI) throw new Error(`Gəmi çəki limiti (${GEMI_MAX_CEKI} t) aşılır — gəmi bata bilər, yüklənə bilməz!`);

  await prisma.tir.update({ where: { id: tirId }, data: { reysId, merhele: "GETDI" } });
  revalidatePath(`/reysler/${reysId}`);
  revalidatePath("/reysler");
}

/** Yükləməni geri al. Borc idisə balansı geri qaytar. */
export async function teyinCixar(fd: FormData) {
  const tirId = String(fd.get("tirId"));
  const reysId = String(fd.get("reysId"));
  const tir = await prisma.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
  const k = tir?.odenisler.find((o) => o.novu === "KORPU");
  if (tir && k?.status === "BORC") {
    await prisma.firma.update({ where: { id: tir.firmaId }, data: { balans: { increment: tir.korpuPulu } } });
    await prisma.odenis.update({ where: { id: k.id }, data: { status: "ODENILMEYIB" } });
  }
  await prisma.tir.update({ where: { id: tirId }, data: { reysId: null, merhele: "NOVBEDE" } });
  revalidatePath(`/reysler/${reysId}`);
  revalidatePath("/reysler");
}

// ===========================================================================
// GƏLƏN GƏMİ (buraxılış) — məlumat kassadan alınıb daxil edilir
// ===========================================================================

const n = (fd: FormData, k: string) => Number(fd.get(k)) || 0;
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Kassadan gələn maşını sistemə əlavə et (gəmi + körpü + park pulu daxil). */
export async function gelenMasinElaveEt(fd: FormData) {
  const reysId = s(fd, "reysId");
  const firmaId = s(fd, "firmaId");
  const yuk = s(fd, "yuk");
  if (!s(fd, "nisan")) throw new Error("Nişan boş ola bilməz");
  if (!firmaId) throw new Error("Firma seçilməlidir");

  const gemiPulu = n(fd, "gemiPulu");
  const korpuPulu = n(fd, "korpuPulu");
  const parkPulu = n(fd, "parkPulu");

  const tir = await prisma.tir.create({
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
    },
  });

  // Kassadan gələn ödənişlər (yalnız məbləği olanlar).
  const odenisler = [
    { novu: "GEMI_DASIMA", mebleg: gemiPulu },
    { novu: "KORPU", mebleg: korpuPulu },
    { novu: "PARK", mebleg: parkPulu },
  ].filter((o) => o.mebleg > 0);
  for (const o of odenisler) {
    await prisma.odenis.create({
      data: { tirId: tir.id, firmaId, novu: o.novu, mebleg: o.mebleg, status: "ODENILMEYIB", qaimeNo: `QN-${tir.nisan}-${o.novu}` },
    });
  }

  revalidatePath(`/reysler/${reysId}`);
}

/** Bütün ödənişləri nağd ödə (ODENILIB). Əvvəl borc olanların balansını geri qaytar. */
export async function hamisiniOde(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  const tir = await prisma.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
  if (!tir) return;
  const borcMebleg = tir.odenisler.filter((o) => o.status === "BORC").reduce((x, o) => x + o.mebleg, 0);
  if (borcMebleg > 0) await prisma.firma.update({ where: { id: tir.firmaId }, data: { balans: { increment: borcMebleg } } });
  await prisma.odenis.updateMany({ where: { tirId }, data: { status: "ODENILIB", tarix: new Date() } });
  revalidatePath(`/reysler/${reysId}`);
}

/** Bütün ödənişləri broker borcuna yaz (BORC + firma balansına borc). */
export async function hamisiniBorcaYaz(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  const tir = await prisma.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
  if (!tir) return;
  const yeniBorc = tir.odenisler.filter((o) => o.status !== "BORC").reduce((x, o) => x + o.mebleg, 0);
  if (yeniBorc > 0) await prisma.firma.update({ where: { id: tir.firmaId }, data: { balans: { decrement: yeniBorc } } });
  await prisma.odenis.updateMany({ where: { tirId }, data: { status: "BORC" } });
  revalidatePath(`/reysler/${reysId}`);
}

/** Park ərazisindən buraxılışa icazə ver — yalnız bütün ödənişlər yekunlaşıbsa. */
export async function buraxilisIcaze(fd: FormData) {
  const tirId = s(fd, "tirId");
  const reysId = s(fd, "reysId");
  const tir = await prisma.tir.findUnique({ where: { id: tirId }, include: { odenisler: true } });
  if (!tir) throw new Error("Maşın tapılmadı");
  if (!buraxilisStatusu(tir).eligible) throw new Error("Bütün ödənişlər (gəmi, körpü, park) yekunlaşmalıdır.");
  await prisma.tir.update({ where: { id: tirId }, data: { merhele: "GETDI" } });
  revalidatePath(`/reysler/${reysId}`);
}
