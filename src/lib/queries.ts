// Prisma əsaslı sorğular — növbə (prioritet sıralı) və dashboard göstəriciləri.
import { prisma } from "./db";
import { PRIORITET_QRUPLARI } from "./tarif";
import type { Tesnifat } from "./domain";
import { firmaOnboardingStatus, surucuOnboardingStatus, brokerOnboardingStatus } from "./onboarding";

// Təsnifat sırası: VIP əvvəl, sonra TƏCİLİ, sonra NORMAL.
const TESNIFAT_RANK: Record<Tesnifat, number> = { VIP: 0, TECILI: 1, NORMAL: 2 };

/** Yük təsvirinə görə təcili prioritet pilləsi (1 ən təcili … 4 ən son); tapılmasa 5. */
export function yukPrioritetTier(yuk: string): number {
  const s = yuk.toLocaleLowerCase("az");
  for (const q of PRIORITET_QRUPLARI) {
    if (q.numuneler.some((n) => s.includes(n.toLocaleLowerCase("az")))) return q.prioritet;
  }
  return 5;
}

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
