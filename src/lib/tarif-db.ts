// Tarif konfiqurasiyasını bazadan oxu/yaz. Körpü mühərriki (tarif.ts) bunu parametr kimi alır.
import { prisma } from "./db";
import { DEFAULT_TARIF, type TarifConfig, type TexnikaBazaNovu } from "./tarif";

/** Cari tarifi bazadan yığ (seed olunmayıbsa DEFAULT_TARIF). */
export async function getTarif(): Promise<TarifConfig> {
  const [t, tex, tiers] = await Promise.all([
    prisma.tarif.findUnique({ where: { id: 1 } }),
    prisma.texnikaTarifi.findMany(),
    prisma.lowbedTier.findMany({ orderBy: { maxTon: "asc" } }),
  ]);
  if (!t) return DEFAULT_TARIF;

  const texnika = { ...DEFAULT_TARIF.texnika };
  for (const r of tex) texnika[r.tip as TexnikaBazaNovu] = { korpu: r.korpu, surucu: r.surucu };

  return {
    metrTarifi: t.metrTarifi,
    tirUzunluq: t.tirUzunluq,
    qosquUzunluq: t.qosquUzunluq,
    dartmaBaza: t.dartmaBaza,
    idxalFaiz: t.idxalFaiz,
    aciqFaiz: t.aciqFaiz,
    vipBaza: t.vipBaza,
    tehlukeliBaza: t.tehlukeliBaza,
    cenElave: t.cenElave,
    gemi: t.gemi,
    yerM2: t.yerM2,
    yerLowbedXidmeti: t.yerLowbedXidmeti,
    lowbedBos: t.lowbedBos,
    texnika,
    lowbedTierler: tiers.length ? tiers.map((x) => ({ maxTon: x.maxTon, mebleg: x.mebleg })) : DEFAULT_TARIF.lowbedTierler,
  };
}

/** DEFAULT_TARIF-ı bazaya yaz (seed / ilk quraşdırma). */
export async function tarifSeedEt() {
  const d = DEFAULT_TARIF;
  const scalars = {
    metrTarifi: d.metrTarifi, tirUzunluq: d.tirUzunluq, qosquUzunluq: d.qosquUzunluq,
    dartmaBaza: d.dartmaBaza, idxalFaiz: d.idxalFaiz, aciqFaiz: d.aciqFaiz,
    vipBaza: d.vipBaza, tehlukeliBaza: d.tehlukeliBaza, cenElave: d.cenElave,
    gemi: d.gemi, yerM2: d.yerM2, yerLowbedXidmeti: d.yerLowbedXidmeti, lowbedBos: d.lowbedBos,
  };
  await prisma.tarif.upsert({ where: { id: 1 }, update: scalars, create: { id: 1, ...scalars } });
  for (const [tip, v] of Object.entries(d.texnika)) {
    await prisma.texnikaTarifi.upsert({ where: { tip }, update: v, create: { tip, ...v } });
  }
  await prisma.lowbedTier.deleteMany();
  await prisma.lowbedTier.createMany({ data: d.lowbedTierler });
}

/** Admin tarif dəyişikliyini yaz (skalyarlar + texnika + pillələr). */
export async function tarifYaz(data: {
  scalars: Partial<Record<
    "metrTarifi" | "tirUzunluq" | "qosquUzunluq" | "dartmaBaza" | "idxalFaiz" | "aciqFaiz" |
    "vipBaza" | "tehlukeliBaza" | "cenElave" | "gemi" | "yerM2" | "yerLowbedXidmeti" | "lowbedBos",
    number
  >>;
  texnika?: { tip: string; korpu: number; surucu: number }[];
  tierler?: { maxTon: number; mebleg: number }[];
}) {
  await prisma.tarif.update({ where: { id: 1 }, data: data.scalars });
  if (data.texnika) {
    for (const r of data.texnika) {
      await prisma.texnikaTarifi.update({ where: { tip: r.tip }, data: { korpu: r.korpu, surucu: r.surucu } });
    }
  }
  if (data.tierler) {
    await prisma.lowbedTier.deleteMany();
    await prisma.lowbedTier.createMany({ data: data.tierler });
  }
}
