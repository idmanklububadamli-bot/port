// Tır yaratma xidməti — yeni gələn maşının qeydiyyatı.
// Sürücü upsert olunur (passport ilə), körpü pulu hesablanır, təsnifat təyin olunur,
// növbə nömrəsi verilir, Tır + KÖRPÜ ödənişi + status jurnalı bir yerdə yaradılır.
import { prisma } from "./db";
import { tirinKorpuPulu, type KorpuSahaleri } from "./korpu-adapter";
import { yukTesnifati, type Tesnifat } from "./domain";
import { getTarif } from "./tarif-db";
import type { SessionUser } from "./auth-user";

export interface YeniTirGirisi extends KorpuSahaleri {
  // Nəqliyyat
  nisan: string; // dartıcı / əsas nömrə
  qosquNisan?: string | null; // qoşqu nömrəsi
  firmaId: string;
  // Sürücü (passport ilə upsert)
  surucuAd?: string | null;
  passport?: string | null;
  surucuOlke?: string | null;
  // Yük / sənəd
  yuk: string; // yükün tərkibi
  teyinat: string; // təyinat məntəqəsi
  menseOlke?: string | null; // hansı ölkədən
  teyinatOlke?: string | null; // hansı ölkəyə
  senedFormasi?: string | null;
  // Broker / ödəniş
  brokerId?: string | null;
  odenisFormasi?: string | null;
  // Çəki (kg — gəmi tutumu limiti üçün ton-a çevrilir)
  cekiKg?: number | null;
  // Prioritet
  vip?: boolean; // əlavə ödəniş edən → VIP prioritet
}

export async function tirYarat(g: YeniTirGirisi, user?: SessionUser) {
  if (!g.nisan.trim()) throw new Error("Dartıcı/əsas nömrə boş ola bilməz");
  if (!g.yuk.trim()) throw new Error("Yükün tərkibi boş ola bilməz");
  // Validasiya (audit #7, #10): eksik data səssiz ən ucuz tarifə düşməsin.
  if (g.korpuNovu === "lowbed" && g.dolu && (g.ton == null || g.ton <= 0)) {
    throw new Error("Dolu low bed üçün tonaj daxil edilməlidir.");
  }
  if (g.korpuNovu === "texnika" && !g.texnikaNovu?.trim()) {
    throw new Error("Texnika növü seçilməlidir.");
  }
  const firma = await prisma.firma.findUnique({ where: { id: g.firmaId } });
  if (!firma) throw new Error("Firma tapılmadı");

  // Sürücü: passport verilibsə upsert (firma daxilində), yoxsa boş.
  let surucuId: string | null = null;
  if (g.passport?.trim() || g.surucuAd?.trim()) {
    const movcud = g.passport?.trim()
      ? await prisma.surucu.findFirst({ where: { sexsiyyet: g.passport.trim(), firmaId: g.firmaId } })
      : null;
    const surucu =
      movcud ??
      (await prisma.surucu.create({
        data: {
          ad: g.surucuAd?.trim() || "Naməlum sürücü",
          sexsiyyet: g.passport?.trim() || null,
          olke: g.surucuOlke?.trim() || null,
          firmaId: g.firmaId,
        },
      }));
    surucuId = surucu.id;
  }

  const tarif = await getTarif(); // cari tarif bazadan
  const netice = tirinKorpuPulu(g, tarif);
  const tesnifat: Tesnifat = g.vip ? "VIP" : yukTesnifati(g.yuk);
  const cekiTon = g.cekiKg && g.cekiKg > 0 ? Math.round((g.cekiKg / 1000) * 1000) / 1000 : null;

  // Tır + KÖRPÜ ödənişi + audit jurnalı ATOMİK yaradılır (audit #5: yarımçıq qalma yox).
  // Yeni giriş çoxşöbəli axının BAŞINDA (GELDI/qapı) yaranır; növbə nömrəsi NÖVBƏYƏ çatanda verilir.
  const tir = await prisma.$transaction(async (tx) => {
    const t = await tx.tir.create({
      data: {
        nisan: g.nisan.trim(),
        qosquNisan: g.qosquNisan?.trim() || null,
        firmaId: g.firmaId,
        surucuId,
        brokerId: g.brokerId || null,
        yuk: g.yuk.trim(),
        teyinat: g.teyinat.trim(),
        menseOlke: g.menseOlke?.trim() || null,
        teyinatOlke: g.teyinatOlke?.trim() || null,
        senedFormasi: g.senedFormasi?.trim() || null,
        odenisFormasi: g.odenisFormasi?.trim() || null,
        uzunluq: g.uzunluq ?? null,
        ceki: cekiTon,
        tesnifat,
        merhele: "GELDI",
        novbeYeri: null,
        gelisVaxti: new Date(),
        korpuNovu: g.korpuNovu,
        texnikaNovu: g.texnikaNovu ?? null,
        qosqu: !!g.qosqu,
        ikiQatDartma: !!g.ikiQatDartma,
        ikiQatSurucu: !!g.ikiQatSurucu,
        dolu: g.dolu ?? null,
        ton: g.ton ?? null,
        m2: g.m2 ?? null,
        bizimLowbed: !!g.bizimLowbed,
        idxal: !!g.idxal,
        aciqYuk: !!g.aciqYuk,
        vip: !!g.vip,
        korpuPulu: netice.cem,
      },
    });

    await tx.odenis.create({
      data: {
        tirId: t.id,
        firmaId: g.firmaId,
        novu: "KORPU",
        mebleg: netice.cem,
        valyuta: "USD",
        status: "ODENILMEYIB",
        qaimeNo: `QN-${t.nisan}`,
      },
    });

    await tx.statusLog.create({
      data: {
        tirId: t.id,
        merhele: "GELDI",
        oncekiMerhele: null,
        userId: user?.id ?? null,
        userEmail: user?.email ?? null,
        rol: user?.rol ?? null,
        qeyd: "Yeni giriş — qapıda qeydə alındı",
      },
    });

    return t;
  });

  return { tir, korpuPulu: netice.cem, tesnifat };
}
