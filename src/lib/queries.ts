// Prisma əsaslı sorğular — növbə (prioritet sıralı) və dashboard göstəriciləri.
import { prisma } from "./db";
import type { Tesnifat } from "./domain";
import { firmaOnboardingStatus, surucuOnboardingStatus, brokerOnboardingStatus } from "./onboarding";
import { yukPrioritetTier } from "./domain";

// Təsnifat sırası: VIP əvvəl, sonra TƏCİLİ, sonra NORMAL.
const TESNIFAT_RANK: Record<Tesnifat, number> = { VIP: 0, TECILI: 1, NORMAL: 2 };

export { yukPrioritetTier }; // geriyə uyğunluq üçün re-export

/**
 * Növbədəki tırlar, prioritet sırası ilə:
 *   1) təsnifat (VIP → TƏCİLİ → NORMAL)
 *   2) TƏCİLİ-lər arasında yük pilləsi (partlayıcı → canlı → soyudulmuş → donmuş)
 *   3) növbə nömrəsi, sonra gəliş vaxtı
 */
export async function novbedekiTirlar() {
  const tirlar = await prisma.tir.findMany({
    where: { merhele: "NOVBEDE" },
    include: { firma: true, surucu: true, reys: true, odenisler: true },
  });

  return tirlar.sort((a, b) => {
    const ra = TESNIFAT_RANK[a.tesnifat as Tesnifat] ?? 9;
    const rb = TESNIFAT_RANK[b.tesnifat as Tesnifat] ?? 9;
    if (ra !== rb) return ra - rb;
    if (a.tesnifat === "TECILI" && b.tesnifat === "TECILI") {
      const ta = yukPrioritetTier(a.yuk);
      const tb = yukPrioritetTier(b.yuk);
      if (ta !== tb) return ta - tb;
    }
    const na = a.novbeYeri ?? Number.MAX_SAFE_INTEGER;
    const nb = b.novbeYeri ?? Number.MAX_SAFE_INTEGER;
    if (na !== nb) return na - nb;
    return a.gelisVaxti.getTime() - b.gelisVaxti.getTime();
  });
}

/** Dashboard göstəriciləri. */
export async function dashboardStats() {
  const [novbedeTir, yolaDusen, firmaSayi, reysler, odenisler] = await Promise.all([
    prisma.tir.count({ where: { merhele: "NOVBEDE" } }),
    prisma.tir.count({ where: { merhele: "GETDI" } }),
    prisma.firma.count(),
    prisma.reys.findMany(),
    prisma.odenis.findMany(),
  ]);

  const aktivReysler = reysler.filter((r) => r.status === "YUKLENIR" || r.status === "YOLDA").length;
  const novbetiReys =
    reysler.find((r) => r.status === "YUKLENIR") ?? reysler.find((r) => r.status === "PLANLASDIRILIB") ?? null;

  const umumiMebleg = odenisler.reduce((s, o) => s + o.mebleg, 0);
  const yigilan = odenisler.filter((o) => o.status === "ODENILIB").reduce((s, o) => s + o.mebleg, 0);
  const odenilmemis = odenisler.filter((o) => o.status !== "ODENILIB");

  return {
    novbedeTir,
    yolaDusen,
    firmaSayi,
    aktivReysler,
    novbetiReys,
    umumiMebleg, // $
    yigilan, // $
    odenilmemisMebleg: odenilmemis.reduce((s, o) => s + o.mebleg, 0),
    odenilmemisSayi: odenilmemis.length,
  };
}

// --- Gəmi yükləmə (boarding) ---------------------------------------------

/** Bir tırın gəmiyə yüklənmə (ödəniş) vəziyyəti. */
export function yuklemeStatusu(t: { brokerId: string | null; odenisler: { novu: string; status: string }[] }) {
  const korpu = t.odenisler.find((o) => o.novu === "KORPU");
  const odenilib = korpu?.status === "ODENILIB";
  const borc = korpu?.status === "BORC";
  const brokerVar = !!t.brokerId;
  // Yüklənə bilər YALNIZ ödəniş yekunlaşdıqda: ya ödənilib, ya da borca yazılıb.
  // (Operator açıq seçir: "Ödənildi" yoxsa "Broker borcu".)
  const eligible = odenilib || borc;
  const etiket = odenilib ? "Ödənilib" : borc ? "Borca yazılıb" : "Ödəniş gözlənilir";
  return { odenilib, borc, brokerVar, eligible, etiket };
}

/** Gələn maşının buraxılış (ödəniş) vəziyyəti — bütün ödənişləri yekunlaşıbmı. */
export function buraxilisStatusu(t: { odenisler: { status: string; mebleg: number }[] }) {
  const hamisi = t.odenisler;
  const yekunlashan = hamisi.filter((o) => o.status === "ODENILIB" || o.status === "BORC");
  const cem = hamisi.reduce((s, o) => s + o.mebleg, 0);
  // Ödəniş sətri olmayan (azad/sıfır) maşın da buraxıla bilər — əks halda əbədi bloklanardı (audit #6).
  const eligible = hamisi.length === 0 || yekunlashan.length === hamisi.length;
  const borcVar = hamisi.some((o) => o.status === "BORC");
  const etiket = eligible ? (borcVar ? "Borca yazılıb" : "Ödənilib") : "Ödəniş gözlənilir";
  return { eligible, cem, borcVar, etiket, odenilenSay: yekunlashan.length, cemSay: hamisi.length };
}

/**
 * Gəmi yükləmə növbəsi (boarding hovuzu): gözləyən (NOVBEDE, reyssiz) tırlar,
 * VIP → Təcili (yük pilləsi) → Normal (FIFO — gəliş vaxtı) sırası ilə.
 */
export async function yuklemeNovbesi() {
  const tirlar = await prisma.tir.findMany({
    where: { merhele: "NOVBEDE", reysId: null },
    include: { firma: true, odenisler: true },
  });
  const sirali = tirlar.sort((a, b) => {
    const ra = TESNIFAT_RANK[a.tesnifat as Tesnifat] ?? 9;
    const rb = TESNIFAT_RANK[b.tesnifat as Tesnifat] ?? 9;
    if (ra !== rb) return ra - rb;
    if (a.tesnifat === "TECILI" && b.tesnifat === "TECILI") {
      const ta = yukPrioritetTier(a.yuk);
      const tb = yukPrioritetTier(b.yuk);
      if (ta !== tb) return ta - tb;
    }
    return a.gelisVaxti.getTime() - b.gelisVaxti.getTime(); // FIFO — anbara giriş sırası
  });
  return sirali.map((t) => ({ ...t, yukleme: yuklemeStatusu(t) }));
}

/**
 * Çoxşöbəli əməliyyat axını — pipeline mərhələlərindəki (Gəldi→Gömrük→Park→Terminal) tırlar,
 * hər biri öz şöbəsi tərəfindən irəli keçirilir. NÖVBƏDƏ olanların sayı ayrıca (reysdə yüklənir).
 */
export async function emeliyyatAxini() {
  const aktivMerheleler = ["GELDI", "GOMRUK", "PARKOVKA", "TERMINAL"];
  const [tirlar, novbeSayi] = await Promise.all([
    prisma.tir.findMany({
      where: { merhele: { in: aktivMerheleler } },
      include: { firma: true, reys: true },
      orderBy: [{ gelisVaxti: "asc" }],
      take: 500,
    }),
    prisma.tir.count({ where: { merhele: "NOVBEDE" } }),
  ]);
  const qruplar = aktivMerheleler.map((m) => ({ merhele: m, tirlar: tirlar.filter((t) => t.merhele === m) }));
  return { qruplar, novbeSayi };
}

/** Bir tırın son audit izləri (kim / hansı keçid / nə vaxt). */
export async function tirAuditi(tirId: string, limit = 20) {
  return prisma.statusLog.findMany({ where: { tirId }, orderBy: { vaxt: "desc" }, take: limit });
}

/** Reyslər siyahısı — hər reysə təyin olunmuş tır sayı ilə. */
export async function reyslerSiyahi() {
  return prisma.reys.findMany({
    orderBy: { cixisTarixi: "asc" },
    include: { _count: { select: { tirlar: true } } },
  });
}

/** Bir reysin manifesti — təyin olunmuş bütün tırlar (tam qeydiyyat + ödəniş). */
export async function reysManifest(id: string) {
  return prisma.reys.findUnique({
    where: { id },
    include: {
      tirlar: {
        include: { firma: true, surucu: true, broker: true, odenisler: true },
        orderBy: [{ novbeYeri: "asc" }, { gelisVaxti: "asc" }],
      },
    },
  });
}

/** Hələ reysə təyin olunmamış tırlar (təyinat üçün). */
export async function teyinEdilebilenTirlar() {
  return prisma.tir.findMany({
    where: { reysId: null, merhele: { not: "GETDI" } },
    include: { firma: true },
    orderBy: [{ novbeYeri: "asc" }, { gelisVaxti: "asc" }],
  });
}

/** Onboarding xülasəsi — firma / sürücü / broker hazırlıq statusları ilə. */
export async function onboardingXulasesi() {
  const [firmalar, surucular, brokerlar] = await Promise.all([
    prisma.firma.findMany({ orderBy: { ad: "asc" } }),
    prisma.surucu.findMany({ include: { firma: true } }),
    prisma.broker.findMany({ orderBy: { ad: "asc" } }),
  ]);
  return {
    firmalar: firmalar.map((f) => ({ ...f, status: firmaOnboardingStatus(f) })),
    surucular: surucular.map((s) => ({ ...s, status: surucuOnboardingStatus(s) })),
    brokerlar: brokerlar.map((b) => ({ ...b, status: brokerOnboardingStatus(b) })),
  };
}
