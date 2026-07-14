// =============================================================================
// ASCO Xəzər bərə limanı — KÖRPÜ RÜSUMU (körpü pulu) hesablama məntiqi.
// Bütün məbləğlər ABŞ dolları ($). Rate-lər artıq SABİT deyil — TarifConfig kimi
// verilir (bazadan gəlir); DEFAULT_TARIF yalnız ilkin/default dəyərlərdir.
// =============================================================================

export type TexnikaNovu =
  | "avtobus_traktor" // 5 tondan yuxarı: avtobus, traktor
  | "mikroavtobus" // 5 tona qədər: Ford Transit tipli
  | "minik" // minik avtomobili
  | "motosiklet" // kiçik motosiklet və s.
  | "heyvan_masini" // heyvan maşını
  | "cen_tehlukeli"; // çən tipli texnika + təhlükəli yük (törəmə: təhlükəli + çən əlavəsi)

/** Bazada satır kimi saxlanan texnika növləri (cen_tehlukeli törəmədir, saxlanmır). */
export type TexnikaBazaNovu = Exclude<TexnikaNovu, "cen_tehlukeli">;

/** Bütün tarif parametrləri — admin dəyişir, bazadan gəlir. */
export interface TarifConfig {
  metrTarifi: number; // $/metr (2.36)
  tirUzunluq: number; // default tır uzunluğu (16.5)
  qosquUzunluq: number; // default qoşqu uzunluğu (13.5)
  dartmaBaza: number; // dartma-çıxarma bazası (60) → ×(1+idxal)
  idxalFaiz: number; // 0.18
  aciqFaiz: number; // 0.40
  vipBaza: number; // VIP baza (1000) → ×(1+idxal)
  tehlukeliBaza: number; // təhlükəli baza (200) → ×(1+idxal)
  cenElave: number; // çən texnikanın körpü əlavəsi (200)
  gemi: number; // gəmi / kiçik gəmi (1000)
  yerM2: number; // yer yükü 1 kv.m (50)
  yerLowbedXidmeti: number; // yer yükü low bed xidməti bazası (100) → ×(1+idxal)
  lowbedBos: number; // boş low bed (5)
  texnika: Record<TexnikaBazaNovu, { korpu: number; surucu: number }>;
  lowbedTierler: { maxTon: number; mebleg: number }[]; // dolu low bed pillələri
}

/** İlkin (default) tarif — bazaya seed edilir; admin sonra dəyişir. */
export const DEFAULT_TARIF: TarifConfig = {
  metrTarifi: 2.36,
  tirUzunluq: 16.5,
  qosquUzunluq: 13.5,
  dartmaBaza: 60,
  idxalFaiz: 0.18,
  aciqFaiz: 0.4,
  vipBaza: 1000,
  tehlukeliBaza: 200,
  cenElave: 200,
  gemi: 1000,
  yerM2: 50,
  yerLowbedXidmeti: 100,
  lowbedBos: 5,
  texnika: {
    avtobus_traktor: { korpu: 200, surucu: 40 },
    mikroavtobus: { korpu: 80, surucu: 16 },
    minik: { korpu: 40, surucu: 8 },
    motosiklet: { korpu: 20, surucu: 4 },
    heyvan_masini: { korpu: 200, surucu: 0 },
  },
  lowbedTierler: [
    { maxTon: 100, mebleg: 15 },
    { maxTon: 150, mebleg: 20 },
    { maxTon: 200, mebleg: 30 },
    { maxTon: 1_000_000, mebleg: 50 }, // 201+ (sonsuz əvəzinə böyük ədəd — DB uyğunluğu)
  ],
};

// ---------------------------------------------------------------------------
// Hesablama giriş tipləri (discriminated union)
// ---------------------------------------------------------------------------

interface UmumiOpsiyalar {
  idxal?: boolean; // idxal → körpünün üstünə +18%
  aciqYuk?: boolean; // açıq/çıxıntılı yük → +40%
  vip?: boolean; // VIP prioritet → körpünün üstünə sabit +1180 (növbə gözləməmək)
}

export type KorpuGirisi =
  | ({ novu: "tir"; qosqu?: boolean; uzunluq?: number; ikiQatDartma?: boolean } & UmumiOpsiyalar)
  | ({ novu: "texnika"; tip: TexnikaNovu; ikiQatSurucu?: boolean } & UmumiOpsiyalar)
  | ({ novu: "lowbed"; dolu: boolean; ton?: number } & UmumiOpsiyalar)
  | ({ novu: "yer_yuku"; m2: number; bizimLowbed?: boolean } & UmumiOpsiyalar)
  | ({ novu: "tehlukeli" } & UmumiOpsiyalar)
  | ({ novu: "gemi" } & UmumiOpsiyalar);

export interface KorpuNeticesi {
  setirler: { ad: string; mebleg: number }[]; // audit üçün açıqlama
  altToplam: number; // əlavələrdən əvvəlki cəm
  cem: number; // yekun körpü pulu ($)
}

// ---------------------------------------------------------------------------
// Əsas funksiya — tarif parametr kimi verilir (default DEFAULT_TARIF)
// ---------------------------------------------------------------------------

export function hesablaKorpuPulu(g: KorpuGirisi, tarif: TarifConfig = DEFAULT_TARIF): KorpuNeticesi {
  const setirler: { ad: string; mebleg: number }[] = [];
  const elave = (ad: string, mebleg: number) => setirler.push({ ad, mebleg: round2(mebleg) });

  const dartma = round2(tarif.dartmaBaza * (1 + tarif.idxalFaiz));
  const tehlukeli = round2(tarif.tehlukeliBaza * (1 + tarif.idxalFaiz));
  const vipHaqqi = round2(tarif.vipBaza * (1 + tarif.idxalFaiz));

  switch (g.novu) {
    case "tir": {
      if (g.qosqu) {
        const u = g.uzunluq ?? tarif.qosquUzunluq;
        elave(`Qoşqu ${u}m × ${tarif.metrTarifi}$`, u * tarif.metrTarifi);
        elave(`Dartma-çıxarma (${tarif.dartmaBaza}$ + ${pct(tarif.idxalFaiz)})`, dartma);
        if (g.ikiQatDartma) elave("İkinci dartma-çıxarma", dartma);
      } else {
        const u = g.uzunluq ?? tarif.tirUzunluq;
        elave(`Tır ${u}m × ${tarif.metrTarifi}$`, u * tarif.metrTarifi);
      }
      break;
    }
    case "texnika": {
      if (g.tip === "cen_tehlukeli") {
        elave("Çən tipli + təhlükəli yük", tehlukeli + tarif.cenElave);
      } else {
        const t = tarif.texnika[g.tip];
        elave(`Texnika körpü (${g.tip})`, t.korpu);
        if (t.surucu > 0) elave("Sürücü xidməti", t.surucu);
        if (g.ikiQatSurucu && t.surucu > 0) elave("İkinci sürücü xidməti", t.surucu);
      }
      break;
    }
    case "lowbed": {
      if (!g.dolu) {
        elave("Low bed / açıq yük (boş)", tarif.lowbedBos);
      } else {
        const ton = g.ton ?? 0;
        const tier = tarif.lowbedTierler.find((x) => ton <= x.maxTon) ?? tarif.lowbedTierler.at(-1)!;
        elave(`Dolu low bed (${ton} ton)`, tier.mebleg);
      }
      break;
    }
    case "yer_yuku": {
      elave(`Yer yükü ${g.m2} kv.m × ${tarif.yerM2}$`, g.m2 * tarif.yerM2);
      if (g.bizimLowbed) {
        elave(`Low bed xidməti (${tarif.yerLowbedXidmeti}$ + ${pct(tarif.idxalFaiz)})`, round2(tarif.yerLowbedXidmeti * (1 + tarif.idxalFaiz)));
      }
      break;
    }
    case "tehlukeli": {
      elave(`Təhlükəli yük (${tarif.tehlukeliBaza}$ + ${pct(tarif.idxalFaiz)})`, tehlukeli);
      break;
    }
    case "gemi": {
      elave("Gəmi / kiçik gəmi", tarif.gemi);
      break;
    }
  }

  const altToplam = round2(setirler.reduce((s, x) => s + x.mebleg, 0));
  let cem = altToplam;

  if ("aciqYuk" in g && g.aciqYuk) {
    const f = round2(cem * tarif.aciqFaiz);
    elave(`Açıq/çıxıntılı yük +${pct(tarif.aciqFaiz)}`, f);
    cem = round2(cem + f);
  }
  if ("idxal" in g && g.idxal) {
    const f = round2(cem * tarif.idxalFaiz);
    elave(`İdxal +${pct(tarif.idxalFaiz)}`, f);
    cem = round2(cem + f);
  }
  if ("vip" in g && g.vip) {
    elave(`VIP prioritet (${tarif.vipBaza}$ + ${pct(tarif.idxalFaiz)})`, vipHaqqi);
    cem = round2(cem + vipHaqqi);
  }

  return { setirler, altToplam, cem };
}

// ---------------------------------------------------------------------------
// Təcili gəmi növbəsi — yük prioriteti (kiçik = əvvəl gedir)
// ---------------------------------------------------------------------------

export type YukPrioriteti = 1 | 2 | 3 | 4;

// Nümunələr ASCII kök formada (foldAz ilə tutuşdurulur) — real Excel qeydlərinə uyğun (SIRA/BAGTYYAR).
export const PRIORITET_QRUPLARI: { prioritet: YukPrioriteti; ad: string; numuneler: string[] }[] = [
  { prioritet: 1, ad: "Partlayıcı / detonator", numuneler: ["partlayici", "detonator", "detenator"] },
  { prioritet: 2, ad: "Canlı", numuneler: ["canli", "meyve", "banan"] },
  { prioritet: 3, ad: "Soyudulmuş / qısa müddət", numuneler: ["soyudul", "+4", "yogurt", "sud", "pendir", "toyuq", "krevetka"] },
  { prioritet: 4, ad: "Donmuş / uzun müddət", numuneler: ["donmus", "dondurul", "dondurma", "bali", "ikra", "kuru"] },
];

// ---------------------------------------------------------------------------
// Köməkçi
// ---------------------------------------------------------------------------

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
function pct(f: number): string {
  return `${Math.round(f * 100)}%`;
}
