// ASCO domen sabitləri və "enum" union tipləri.
// SQLite enum saxlamadığı üçün DB-də String, kod tərəfində burada type-safe qorunur.

// Rollar — çoxşöbəli əməliyyat axınına uyğun (hər şöbənin öz rolu).
// ADMIN = tam səlahiyyət; OPERATOR = növbə+yükləmə koordinatoru; qalanlar bir mərhələ sahibidir.
export const ROLLAR = [
  "ADMIN", // tam səlahiyyət
  "CONTROL_TOWER", // idarə qülləsi — reys/gəmi yaradır, planlaşdırır
  "GATE", // qapı — giriş qeydiyyatı / OCR
  "GOMRUK", // gömrük mərhələsi
  "TERMINAL", // terminal operatoru
  "PARK", // park mütəxəssisi / yerləşdirmə
  "FINANCE", // maliyyə — ödəniş qəbulu / tarif
  "OPERATOR", // növbə + gəmiyə yükləmə + buraxılış koordinatoru
  "AGENT", // agent — tır qeydiyyatı
] as const;
export type Rol = (typeof ROLLAR)[number];

/** Rolun oxunaqlı adı (UI üçün). */
export const ROL_AD: Record<Rol, string> = {
  ADMIN: "Administrator",
  CONTROL_TOWER: "İdarə qülləsi",
  GATE: "Qapı (giriş)",
  GOMRUK: "Gömrük",
  TERMINAL: "Terminal",
  PARK: "Park",
  FINANCE: "Maliyyə",
  OPERATOR: "Operator",
  AGENT: "Agent",
};

/** Yük təsnifatı — növbə prioritet qrupu. */
export const TESNIFATLAR = ["NORMAL", "TECILI", "VIP"] as const;
export type Tesnifat = (typeof TESNIFATLAR)[number];

/** Tırın əməliyyat mərhələsi (pipeline). */
export const MERHELELER = [
  "GELDI", // tır gəldi
  "GOMRUK", // gömrükdə (GPS söküb)
  "PARKOVKA", // park ödənişi edib parka keçib
  "TERMINAL", // terminalda
  "NOVBEDE", // növbədə
  "ODENIS", // körpü/ödəniş mərhələsi
  "GETDI", // gəmiyə minib / reysə düşüb
] as const;
export type Merhele = (typeof MERHELELER)[number];

/** Mərhələnin oxunaqlı adı (UI üçün). */
export const MERHELE_AD: Record<Merhele, string> = {
  GELDI: "Gəldi (qapı)",
  GOMRUK: "Gömrükdə",
  PARKOVKA: "Parkda",
  TERMINAL: "Terminalda",
  NOVBEDE: "Növbədə",
  ODENIS: "Ödənişdə",
  GETDI: "Getdi / yükləndi",
};

/** Ödəniş növləri — qarışmır. (PARK = gecikmə park pulu, gələn gəmidə istifadə olunur.) */
export const ODENIS_NOVLERI = ["KORPU", "TEXNIKA", "GEMI_DASIMA", "BILET", "PARK"] as const;
export type OdenisNovu = (typeof ODENIS_NOVLERI)[number];

// BORC = brokerin/firmanın hesabına yazıldı (nağd ödənilmədən yükləndi, sonra bağlanır).
export const ODENIS_STATUSLARI = ["ODENILIB", "ODENILMEYIB", "QISMEN", "BORC"] as const;
export type OdenisStatus = (typeof ODENIS_STATUSLARI)[number];

export const REYS_STATUSLARI = ["PLANLASDIRILIB", "YUKLENIR", "YOLDA", "TAMAMLANIB"] as const;
export type ReysStatus = (typeof REYS_STATUSLARI)[number];

/**
 * ⚠️ GƏMİ TUTUMU LİMİTİ (təhlükəsizlik — aşılarsa gəmi bata bilər).
 * Yüklənən vahidlərin CƏMİ çəkisi və CƏMİ uzunluğu bu limitləri keçə bilməz.
 */
export const GEMI_MAX_CEKI = 150000; // ton
export const GEMI_MAX_UZUNLUQ = 850; // metr

// ---------------------------------------------------------------------------
// Yükün avtomatik təsnifatı — tez xarab olan / canlı yüklər TƏCİLİ işarələnir.
// (VIP təsnifatı yükdən deyil, əlavə ödənişdən asılıdır — ayrıca təyin olunur.)
// ---------------------------------------------------------------------------

/**
 * Azərbaycan/latın hərflərini ASCII-yə normallaşdırır (ə→e, ı/İ/I→i, ş→s, ü→u, ç→c, ğ→g, ö→o).
 * Real Excel ASCII yazır (CANLI, BALIK, DONMUS), sistem isə ə/ı işlədir — bu, hər ikisini uyğunlaşdırır.
 * (Azərbaycan toLowerCase I→ı çevirdiyi üçün əvvəlcə hərfləri əvəz edirik.)
 */
export function foldAz(s: string): string {
  return s
    .replace(/[əƏ]/g, "e")
    .replace(/[ıİIi]/g, "i")
    .replace(/[üÜ]/g, "u")
    .replace(/[öÖ]/g, "o")
    .replace(/[şŞ]/g, "s")
    .replace(/[çÇ]/g, "c")
    .replace(/[ğĞ]/g, "g")
    .toLowerCase();
}

// ---------------------------------------------------------------------------
// TƏCİLİ yük prioriteti — TƏK MƏNBƏ.
// Həm avtomatik təsnifat (yukTesnifati), həm də gəmi növbəsi sırası (yukPrioritetTier)
// bu eyni siyahıdan gəlir — əvvəllər iki ayrı siyahı vardı və uyğunsuz idi (audit #8).
// Nümunələr ASCII kök formada (foldAz ilə tutuşdurulur) — real Excel qeydlərinə (SIRA/BAGTYYAR) uyğun.
// ---------------------------------------------------------------------------

export type YukPrioriteti = 1 | 2 | 3 | 4;

export const PRIORITET_QRUPLARI: { prioritet: YukPrioriteti; ad: string; numuneler: string[] }[] = [
  { prioritet: 1, ad: "Partlayıcı / detonator", numuneler: ["partlayici", "detonator", "detenator"] },
  { prioritet: 2, ad: "Canlı (heyvan / bitki / meyvə)", numuneler: ["canli", "heyvan", "bitki", "meyve", "banan"] },
  { prioritet: 3, ad: "Soyudulmuş / qısa müddət", numuneler: ["soyudul", "+4", "yogurt", "sud", "pendir", "toyuq", "krevetka"] },
  { prioritet: 4, ad: "Donmuş / uzun müddət", numuneler: ["donmus", "dondurul", "et dondurul", "dondurma", "bali", "ikra", "kuru"] },
];

/** Yük təsvirinə görə təcili prioritet pilləsi (1 ən təcili … 4 ən son); təcili deyilsə 5. */
export function yukPrioritetTier(yuk: string): number {
  const s = foldAz(yuk);
  for (const q of PRIORITET_QRUPLARI) {
    if (q.numuneler.some((n) => s.includes(foldAz(n)))) return q.prioritet;
  }
  return 5;
}

/** Yük təsvirinə görə avtomatik təsnifat (NORMAL / TECILI) — prioritet siyahısından törənir. */
export function yukTesnifati(yuk: string): Extract<Tesnifat, "NORMAL" | "TECILI"> {
  return yukPrioritetTier(yuk) <= 4 ? "TECILI" : "NORMAL";
}

// ---------------------------------------------------------------------------
// Real domen məlumatı (limandan gələn Excel-dən: BAGTYYAR manifesti + SIRA sırası).
// Formalarda seçim, seed və tanınma üçün "kodun bilgisi".
// ---------------------------------------------------------------------------

/** Nəqliyyat / broker şirkətləri. FERDI = fərdi (brokersiz, sürücü özü ödəyir). */
export const SIRKETLER = [
  "FERDI", "BABA LOG", "CASPIAN", "ABBASOGLU", "DT LOG", "FERRY CHART",
  "PORT BONDET", "AZTRANSRAIL", "MALIKOGULLARI", "COMFORT", "ARENA",
  "MUTLULAR", "AKAR", "ERSAN", "HORIZON", "IMPORT LOG", "MGL", "PARUS", "AGL",
] as const;

/** Bərə gəmiləri (real adlar). */
export const GEMILER = [
  "Prof. Gül", "Dağıstan", "Azərbaycan", "Şəki", "Zərifə Əliyeva",
  "Bağtıyar", "Balakən", "Barda",
] as const;

/** Marşrutlar (Ələt = Bakı limanı). Gedən = Ələt→X, Gələn = X→Ələt. */
export const MARSRUTLAR = [
  "Ələt → Aktau", "Ələt → Türkmənbaşı", "Ələt → Kuryk",
  "Aktau → Ələt", "Türkmənbaşı → Ələt", "Kuryk → Ələt",
] as const;

/** Mənşə / təyinat ölkələr (manifestdən). */
export const OLKELER = [
  "Türkiyə", "BƏƏ", "Hindistan", "Gürcüstan",
  "Qazaxıstan", "Türkmənistan", "Özbəkistan", "Azərbaycan",
] as const;

/** Tez-tez rast gəlinən yük növləri (manifest + sıra). */
export const YUK_NOVLERI = [
  "Müxtəlif mallar", "Ehtiyat hissələri", "Boru", "Avadanlıq", "İnşaat malları",
  "Tekstil", "Dərman", "Tibbi ləvazimat", "Təhlükəli yük",
  "Donmuş ət", "Donmuş balıq", "Kürü (ikra)", "Krevetka", "Dondurma",
  "Süd məhsulları", "Pendir", "Toyuq", "Banan", "Canlı bitki", "Canlı heyvan",
  "Minik avtomobili", "Texnika",
] as const;

/** Nəqliyyat vasitəsinin standart uzunluqları (m) — manifest C11 sütunu. */
export const UZUNLUQLAR = [16.5, 13.5, 6, 4] as const;
