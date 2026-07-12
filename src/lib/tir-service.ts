// Tır yaratma xidməti — yeni gələn maşının qeydiyyatı.
// Sürücü upsert olunur (passport ilə), körpü pulu hesablanır, təsnifat təyin olunur,
// növbə nömrəsi verilir, Tır + KÖRPÜ ödənişi + status jurnalı bir yerdə yaradılır.
import { prisma } from "./db";
import { tirinKorpuPulu, type KorpuSahaleri } from "./korpu-adapter";
import { yukTesnifati, type Tesnifat } from "./domain";
import { getTarif } from "./tarif-db";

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
  // Prioritet
  vip?: boolean; // əlavə ödəniş edən → VIP prioritet
}

export async function tirYarat(g: YeniTirGirisi) {
  if (!g.nisan.trim()) throw new Error("Dartıcı/əsas nömrə boş ola bilməz");
  if (!g.yuk.trim()) throw new Error("Yükün tərkibi boş ola bilməz");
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

  // Növbədə növbəti mövqe
  const maxN = await prisma.tir.aggregate({ where: { merhele: "NOVBEDE" }, _max: { novbeYeri: true } });
  const novbeYeri = (maxN._max.novbeYeri ?? 0) + 1;

  const tir = await prisma.tir.create({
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
      tesnifat,
      merhele: "NOVBEDE",
      novbeYeri,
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

  await prisma.odenis.create({
    data: {
      tirId: tir.id,
      firmaId: g.firmaId,
      novu: "KORPU",
      mebleg: netice.cem,
      valyuta: "USD",
      status: "ODENILMEYIB",
      qaimeNo: `QN-${tir.nisan}`,
    },
  });

  await prisma.statusLog.create({
    data: { tirId: tir.id, merhele: "NOVBEDE", qeyd: "Yeni giriş — növbəyə əlavə edildi" },
  });

  return { tir, korpuPulu: netice.cem, novbeYeri, tesnifat };
}
