// =============================================================================
// ASCO Xəzər bərə limanı — KÖRPÜ RÜSUMU (körpü pulu) hesablama məntiqi
// Bütün məbləğlər ABŞ dolları ($) ilədir.
//
// İş axını (kontekst üçün):
//   1) Tır gömrükdə GPS söküb.
//   2) Bizdən sıra götürür.
//   3) Park ödənişini edir → parka keçir.
//   4) Sırası yaxınlaşanda gəlir və KÖRPÜ PULUNU ödəyir.
//
// Bu fayl yalnız 4-cü addımı — körpü pulunu — hesablayır.
// (Park ödənişi, gəmi daşıma, bilet ayrı modullardır.)
// =============================================================================

// ---------------------------------------------------------------------------
// Sabit tariflər
// ---------------------------------------------------------------------------

/** İdxal əlavəsi (rüsum) — 18%. İdxal olunan yüklərə tətbiq edilir. */
export const IDXAL_FAIZ = 0.18;

/** Yük açıq / arxadan çıxıntılıdırsa ümumi körpü pulunun üstünə +40%. */
export const ACIQ_YUK_FAIZ = 0.4;

// -- Standart tır / qoşqu (metr hesabı) -------------------------------------
export const METR_TARIFI = 2.36; // $ / metr
export const TIR_UZUNLUK = 16.5; // standart tır uzunluğu (m) → 38.94 $
export const QOSQU_UZUNLUK = 13.5; // qoşqu uzunluğu (m)      → 31.86 $

/** Dartma-çıxarma xidməti: 60 $ + 18% = 70.80 $. */
export const DARTMA_CIXARMA_BAZA = 60;
export const DARTMA_CIXARMA = round2(DARTMA_CIXARMA_BAZA * (1 + IDXAL_FAIZ)); // 70.80

// -- Texnika körpü pulları (baza körpü + sürücü xidməti) --------------------
export type TexnikaNovu =
  | "avtobus_traktor" // 5 tondan yuxarı: avtobus, traktor
  | "mikroavtobus" // 5 tona qədər: Ford Transit tipli mikroavtobus / yük
  | "minik" // minik avtomobili
  | "motosiklet" // kiçik motosiklet və o tipli texnika
  | "heyvan_masini" // heyvan maşını
  | "cen_tehlukeli"; // çən tipli texnika + təhlükəli yük

export const TEXNIKA_TARIFLERI: Record<
  TexnikaNovu,
  { korpu: number; surucu: number }
> = {
  avtobus_traktor: { korpu: 200, surucu: 40 },
  mikroavtobus: { korpu: 80, surucu: 16 },
  minik: { korpu: 40, surucu: 8 },
  motosiklet: { korpu: 20, surucu: 4 },
  heyvan_masini: { korpu: 200, surucu: 0 },
  // Çən tipli texnikada təhlükəli yük: təhlükəli yük 236$ (200+18%) + çən texnikanın körpüsü 200$ = 436$.
  cen_tehlukeli: { korpu: 236 + 200, surucu: 0 },
};

// -- Low bed / açıq yük (dolu / boş) ----------------------------------------
export const LOWBED_BOS = 5; // boş low bed / açıq yük

/** Dolu low bed — tonaja görə pilləli tarif. */
export const LOWBED_DOLU_TIERLER: { maxTon: number; mebleg: number }[] = [
  { maxTon: 100, mebleg: 15 }, // ≤100 ton
  { maxTon: 150, mebleg: 20 }, // 101–150 ton
  { maxTon: 200, mebleg: 30 }, // 151–200 ton
  { maxTon: Infinity, mebleg: 50 }, // 201 və daha çox ton
];

// -- Yer yükü ---------------------------------------------------------------
export const YER_YUKU_M2 = 50; // 1 kv.m = 50 $
/** Low bed xidmətini biz veririksə: 100 $ + 18% (sabit əlavə). */
export const YER_YUKU_LOWBED_XIDMETI = 100;

// -- Xüsusi kateqoriyalar ---------------------------------------------------
export const TEHLUKELI_YUK = round2(200 * (1 + IDXAL_FAIZ)); // 236 (200 + 18%)
export const GEMI = 1000; // gəmi / kiçik gəmi (baza; daşıyan nəqliyyatın körpü pulu üstünə gələ bilər)

/**
 * VIP prioritet rüsumu: 1000 $ + 18% = 1180 $ (18% yalnız 1000-ə).
 * Gedən tırın növbə gözləməməsi üçün sabit haqqdır — körpü pulunun ÜSTÜNƏ əlavə olunur
 * (körpünü əvəz ETMİR). Yəni VIP müştərinin cəmi = körpü pulu + 1180.
 */
export const VIP = round2(1000 * (1 + IDXAL_FAIZ)); // 1180

// ---------------------------------------------------------------------------
// Hesablama giriş tipləri (discriminated union)
// ---------------------------------------------------------------------------

interface UmumiOpsiyalar {
  idxal?: boolean; // idxal olunursa körpü pulunun üstünə +18%
  aciqYuk?: boolean; // yük açıq / arxadan çıxıntılıdırsa +40%
  vip?: boolean; // VIP prioritet: körpünün üstünə sabit +1180 (növbə gözləməmək üçün)
}

export type KorpuGirisi =
  | ({
      novu: "tir";
      // qosqu=false → sürücülü/dartıcılı tır, gəmiyə özü minir: yalnız metr (default 16.5m).
      // qosqu=true → dartıcısız qoşqu, özü gedə bilmir: metr (default 13.5m) + dartma-çıxarma.
      qosqu?: boolean;
      uzunluq?: number; // ölçü (m) — verilməsə default (tır 16.5 / qoşqu 13.5)
      ikiQatDartma?: boolean; // iki qat dartma-çıxarma (yalnız qoşquya aiddir)
    } & UmumiOpsiyalar)
  | ({
      novu: "texnika";
      tip: TexnikaNovu;
      ikiQatSurucu?: boolean; // iki qat sürücü xidməti
    } & UmumiOpsiyalar)
  | ({
      novu: "lowbed";
      dolu: boolean;
      ton?: number; // dolu isə tonaj (pilləli tarif üçün)
    } & UmumiOpsiyalar)
  | ({
      novu: "yer_yuku";
      m2: number; // sahə (kv.m)
      bizimLowbed?: boolean; // low bed xidmətini biz veririksə
    } & UmumiOpsiyalar)
  | ({ novu: "tehlukeli" } & UmumiOpsiyalar)
  | ({ novu: "gemi" } & UmumiOpsiyalar);

export interface KorpuNeticesi {
  setirler: { ad: string; mebleg: number }[]; // hesabın açıqlaması (audit üçün)
  altToplam: number; // əlavələrdən əvvəlki cəm
  cem: number; // yekun körpü pulu ($)
}

// ---------------------------------------------------------------------------
// Əsas funksiya
// ---------------------------------------------------------------------------

export function hesablaKorpuPulu(g: KorpuGirisi): KorpuNeticesi {
  const setirler: { ad: string; mebleg: number }[] = [];
  const elave = (ad: string, mebleg: number) =>
    setirler.push({ ad, mebleg: round2(mebleg) });

  switch (g.novu) {
    case "tir": {
      if (g.qosqu) {
        // Dartıcısız qoşqu — özü gedə bilmir: metr + dartma-çıxarma (dartıcı gəmiyə salıb-çıxarır).
        const u = g.uzunluq ?? QOSQU_UZUNLUK;
        elave(`Qoşqu ${u}m × ${METR_TARIFI}$`, u * METR_TARIFI);
        elave("Dartma-çıxarma (60$ + 18%)", DARTMA_CIXARMA);
        if (g.ikiQatDartma) elave("İkinci dartma-çıxarma", DARTMA_CIXARMA);
      } else {
        // Sürücülü/dartıcılı tır — gəmiyə özü minir: yalnız metr.
        const u = g.uzunluq ?? TIR_UZUNLUK;
        elave(`Tır ${u}m × ${METR_TARIFI}$`, u * METR_TARIFI);
      }
      break;
    }
    case "texnika": {
      const t = TEXNIKA_TARIFLERI[g.tip];
      elave(`Texnika körpü (${g.tip})`, t.korpu);
      if (t.surucu > 0) elave("Sürücü xidməti", t.surucu);
      if (g.ikiQatSurucu && t.surucu > 0) elave("İkinci sürücü xidməti", t.surucu);
      break;
    }
    case "lowbed": {
      if (!g.dolu) {
        elave("Low bed / açıq yük (boş)", LOWBED_BOS);
      } else {
        const ton = g.ton ?? 0;
        const tier = LOWBED_DOLU_TIERLER.find((x) => ton <= x.maxTon)!;
        elave(`Dolu low bed (${ton} ton)`, tier.mebleg);
      }
      break;
    }
    case "yer_yuku": {
      elave(`Yer yükü ${g.m2} kv.m × ${YER_YUKU_M2}$`, g.m2 * YER_YUKU_M2);
      if (g.bizimLowbed) elave("Low bed xidməti (100$ + 18%)", YER_YUKU_LOWBED_XIDMETI * (1 + IDXAL_FAIZ));
      break;
    }
    case "tehlukeli": {
      elave("Təhlükəli yük (200$ + 18%)", TEHLUKELI_YUK);
      break;
    }
    case "gemi": {
      elave("Gəmi / kiçik gəmi", GEMI);
      break;
    }
  }

  const altToplam = round2(setirler.reduce((s, x) => s + x.mebleg, 0));
  let cem = altToplam;

  // Əlavələr (bu ardıcıllıqla tətbiq olunur)
  if ("aciqYuk" in g && g.aciqYuk) {
    const f = round2(cem * ACIQ_YUK_FAIZ);
    elave("Açıq/çıxıntılı yük +40%", f);
    cem = round2(cem + f);
  }
  if ("idxal" in g && g.idxal) {
    const f = round2(cem * IDXAL_FAIZ);
    elave("İdxal +18%", f);
    cem = round2(cem + f);
  }
  // VIP prioritet rüsumu — körpünün üstünə sabit əlavə (ən sonda).
  if ("vip" in g && g.vip) {
    elave("VIP prioritet (1000$ + 18%)", VIP);
    cem = round2(cem + VIP);
  }

  return { setirler, altToplam, cem };
}

// ---------------------------------------------------------------------------
// Təcili gəmi növbəsi — yük prioriteti
// Kiçik rəqəm = daha yüksək prioritet (əvvəl gedir).
// ---------------------------------------------------------------------------

export type YukPrioriteti = 1 | 2 | 3 | 4;

/**
 * Təcili gəmi ilə getməli yüklərin prioritet sırası:
 *   1 — Partlayıcı maddələr, detonatorlar
 *   2 — Canlı heyvanlar, canlı bitki, meyvə
 *   3 — Soyudulmuş ət (+4°C); qısa saxlanma müddətli süd (yoğurt və s.)
 *   4 — Donmuş ət, balıq məhsulları, (uzun saxlanma) süd məhsulları
 */
export const PRIORITET_QRUPLARI: { prioritet: YukPrioriteti; ad: string; numuneler: string[] }[] = [
  { prioritet: 1, ad: "Partlayıcı / detonator", numuneler: ["partlayıcı maddələr", "detonator"] },
  { prioritet: 2, ad: "Canlı", numuneler: ["canlı heyvan", "canlı bitki", "meyvə"] },
  { prioritet: 3, ad: "Soyudulmuş / qısa müddət", numuneler: ["soyudulmuş ət", "+4°C", "yoğurt", "az saxlanma süd"] },
  { prioritet: 4, ad: "Donmuş / uzun müddət", numuneler: ["donmuş ət", "balıq", "süd məhsulları"] },
];

// ---------------------------------------------------------------------------
// Köməkçi
// ---------------------------------------------------------------------------

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
