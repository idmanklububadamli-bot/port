// ASCO domen sabitləri və "enum" union tipləri.
// SQLite enum saxlamadığı üçün DB-də String, kod tərəfində burada type-safe qorunur.

export const ROLLAR = ["ADMIN", "OPERATOR", "FINANCE", "AGENT", "GATE"] as const;
export type Rol = (typeof ROLLAR)[number];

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

/** Ödəniş növləri — qarışmır. (PARK = gecikmə park pulu, gələn gəmidə istifadə olunur.) */
export const ODENIS_NOVLERI = ["KORPU", "TEXNIKA", "GEMI_DASIMA", "BILET", "PARK"] as const;
export type OdenisNovu = (typeof ODENIS_NOVLERI)[number];

// BORC = brokerin/firmanın hesabına yazıldı (nağd ödənilmədən yükləndi, sonra bağlanır).
export const ODENIS_STATUSLARI = ["ODENILIB", "ODENILMEYIB", "QISMEN", "BORC"] as const;
export type OdenisStatus = (typeof ODENIS_STATUSLARI)[number];

export const REYS_STATUSLARI = ["PLANLASDIRILIB", "YUKLENIR", "YOLDA", "TAMAMLANIB"] as const;
export type ReysStatus = (typeof REYS_STATUSLARI)[number];

// ---------------------------------------------------------------------------
// Yükün avtomatik təsnifatı — tez xarab olan / canlı yüklər TƏCİLİ işarələnir.
// (VIP təsnifatı yükdən deyil, əlavə ödənişdən asılıdır — ayrıca təyin olunur.)
// ---------------------------------------------------------------------------

// Qeyd: qısa latın formaları ("et", "sud") başqa sözlərin içində yanlış tapıldığı üçün
// ("metal" → "et") daxil edilmir — Azərbaycan mətnində ə/ü/ı işlədilir.
const TECILI_ACAR_SOZLER = [
  "ət", "süd", "toyuq", "heyvan", "bitki", "meyvə",
  "balıq", "yoğurt", "soyudul", "donmuş",
  "partlayıcı", "detonator", "canlı",
];

/** Yük təsvirinə görə avtomatik təsnifat (NORMAL / TECILI). */
export function yukTesnifati(yuk: string): Extract<Tesnifat, "NORMAL" | "TECILI"> {
  const s = yuk.toLocaleLowerCase("az");
  return TECILI_ACAR_SOZLER.some((k) => s.includes(k)) ? "TECILI" : "NORMAL";
}
