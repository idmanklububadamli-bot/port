// ASCO — Xəzər dəniz daşımaları əməliyyat sistemi üçün nümunə (mock) məlumatlar.
// Real bazaya (Prisma/Postgres) keçid üçün burdakı tiplər saxlanılır,
// yalnız məlumat mənbəyi dəyişəcək.

// ---------------------------------------------------------------------------
// Tiplər
// ---------------------------------------------------------------------------

export type ReysStatus = "Planlaşdırılıb" | "Yüklənir" | "Yolda" | "Tamamlanıb";

export interface Reys {
  id: string;
  gemi: string; // bərə / gəmi adı
  marsrut: string; // marşrut, məs. "Ələt → Türkmənbaşı"
  cixisTarixi: string; // çıxış tarixi (gg.aa.iiii ss:dd)
  tutum: number; // tır tutumu
  yuklenmis: number; // yüklənmiş / təyin olunmuş tır sayı
  status: ReysStatus;
}

export type TirStatus = "Növbədə" | "Yüklənir" | "Yolda" | "Çatıb";
export type OdenisStatus = "Ödənilib" | "Ödənilməyib" | "Qismən";

export interface Tir {
  id: string;
  nisan: string; // qeydiyyat nişanı, məs. "90-AB-123"
  firmaId: string;
  surucu: string;
  yuk: string; // yük növü
  teyinat: string; // təyinat məntəqəsi
  novbeYeri: number | null; // növbədəki mövqe (növbədə deyilsə null)
  gelisVaxti: string; // növbəyə gəliş vaxtı
  status: TirStatus;
  reysId: string | null; // təyin olunmuş reys
  mebleg: number; // ödəniş məbləği (AZN)
  odenis: OdenisStatus;
}

export interface Firma {
  id: string;
  ad: string;
  voen: string; // VÖEN
  elaqe: string; // əlaqələndirən şəxs
  telefon: string;
  tirSayi: number;
  balans: number; // müsbət = artıq ödəniş, mənfi = borc (AZN)
}

export interface Odenis {
  id: string;
  qaimeNo: string; // qaimə nömrəsi
  tirNisan: string;
  firmaId: string;
  mebleg: number;
  tarix: string;
  status: OdenisStatus;
}

// ---------------------------------------------------------------------------
// Firmalar
// ---------------------------------------------------------------------------

export const firmalar: Firma[] = [
  { id: "f1", ad: "Bakı Logistika MMC", voen: "1400123456", elaqe: "Elçin Məmmədov", telefon: "+994 50 234 12 34", tirSayi: 4, balans: -8600 },
  { id: "f2", ad: "Xəzər Trans MMC", voen: "1500987654", elaqe: "Rəşad Quliyev", telefon: "+994 55 611 45 67", tirSayi: 3, balans: 0 },
  { id: "f3", ad: "Aran Nəqliyyat", voen: "1300456789", elaqe: "Samir Əliyev", telefon: "+994 51 305 78 90", tirSayi: 2, balans: -3200 },
  { id: "f4", ad: "Silk Way Cargo", voen: "1600321987", elaqe: "Tural Həsənov", telefon: "+994 70 200 33 22", tirSayi: 3, balans: 1500 },
  { id: "f5", ad: "Turan Logistics", voen: "1700741852", elaqe: "Kənan İsmayılov", telefon: "+994 77 415 09 63", tirSayi: 2, balans: -1200 },
  { id: "f6", ad: "İpək Yolu Daşımaları", voen: "1200963258", elaqe: "Nicat Abbasov", telefon: "+994 50 888 74 12", tirSayi: 3, balans: 0 },
];

// ---------------------------------------------------------------------------
// Reyslər
// ---------------------------------------------------------------------------

export const reysler: Reys[] = [
  { id: "r1", gemi: "Balakən", marsrut: "Ələt → Türkmənbaşı", cixisTarixi: "05.07.2026 14:00", tutum: 50, yuklenmis: 42, status: "Yüklənir" },
  { id: "r2", gemi: "Barda", marsrut: "Ələt → Aktau", cixisTarixi: "05.07.2026 20:30", tutum: 45, yuklenmis: 30, status: "Yüklənir" },
  { id: "r3", gemi: "Şəhriyar", marsrut: "Ələt → Qurıq", cixisTarixi: "06.07.2026 09:00", tutum: 48, yuklenmis: 12, status: "Planlaşdırılıb" },
  { id: "r4", gemi: "Azərbaycan", marsrut: "Türkmənbaşı → Ələt", cixisTarixi: "04.07.2026 22:00", tutum: 50, yuklenmis: 50, status: "Yolda" },
  { id: "r5", gemi: "Zərifə Əliyeva", marsrut: "Aktau → Ələt", cixisTarixi: "03.07.2026 18:00", tutum: 45, yuklenmis: 45, status: "Tamamlanıb" },
  { id: "r6", gemi: "Balakən", marsrut: "Ələt → Türkmənbaşı", cixisTarixi: "07.07.2026 15:00", tutum: 50, yuklenmis: 5, status: "Planlaşdırılıb" },
];

// ---------------------------------------------------------------------------
// Tırlar (növbə + təyinat + ödəniş)
// ---------------------------------------------------------------------------

export const tirlar: Tir[] = [
  { id: "t1", nisan: "90-AB-123", firmaId: "f1", surucu: "İlqar Səfərov", yuk: "Tekstil məhsulları", teyinat: "Türkmənbaşı", novbeYeri: 1, gelisVaxti: "05.07.2026 06:20", status: "Növbədə", reysId: "r1", mebleg: 2150, odenis: "Ödənilməyib" },
  { id: "t2", nisan: "10-CD-456", firmaId: "f2", surucu: "Ramil Nağıyev", yuk: "Ərzaq məhsulları", teyinat: "Aktau", novbeYeri: 2, gelisVaxti: "05.07.2026 06:45", status: "Növbədə", reysId: "r2", mebleg: 1980, odenis: "Ödənilib" },
  { id: "t3", nisan: "77-EF-789", firmaId: "f3", surucu: "Vüqar Əhmədov", yuk: "Tikinti materialları", teyinat: "Qurıq", novbeYeri: 3, gelisVaxti: "05.07.2026 07:10", status: "Növbədə", reysId: null, mebleg: 2400, odenis: "Ödənilməyib" },
  { id: "t4", nisan: "50-GH-234", firmaId: "f4", surucu: "Anar Bağırov", yuk: "Kimyəvi məhsullar", teyinat: "Türkmənbaşı", novbeYeri: 4, gelisVaxti: "05.07.2026 07:35", status: "Növbədə", reysId: "r1", mebleg: 2650, odenis: "Qismən" },
  { id: "t5", nisan: "90-IJ-567", firmaId: "f5", surucu: "Elvin Cəfərov", yuk: "Avtomobil hissələri", teyinat: "Aktau", novbeYeri: 5, gelisVaxti: "05.07.2026 08:05", status: "Növbədə", reysId: "r2", mebleg: 1750, odenis: "Ödənilməyib" },
  { id: "t6", nisan: "10-KL-890", firmaId: "f6", surucu: "Orxan Vəliyev", yuk: "Taxta məmulatları", teyinat: "Türkmənbaşı", novbeYeri: 6, gelisVaxti: "05.07.2026 08:30", status: "Növbədə", reysId: null, mebleg: 2050, odenis: "Ödənilib" },
  { id: "t7", nisan: "60-MN-345", firmaId: "f1", surucu: "Tərlan Qasımov", yuk: "Metal konstruksiyalar", teyinat: "Qurıq", novbeYeri: 7, gelisVaxti: "05.07.2026 09:00", status: "Növbədə", reysId: null, mebleg: 2900, odenis: "Ödənilməyib" },
  { id: "t8", nisan: "90-OP-678", firmaId: "f2", surucu: "Fərid Hüseynov", yuk: "Ərzaq məhsulları", teyinat: "Aktau", novbeYeri: null, gelisVaxti: "05.07.2026 05:40", status: "Yüklənir", reysId: "r2", mebleg: 1980, odenis: "Ödənilib" },
  { id: "t9", nisan: "10-QR-901", firmaId: "f4", surucu: "Rauf Məmmədli", yuk: "Tekstil məhsulları", teyinat: "Türkmənbaşı", novbeYeri: null, gelisVaxti: "05.07.2026 05:10", status: "Yüklənir", reysId: "r1", mebleg: 2150, odenis: "Ödənilib" },
  { id: "t10", nisan: "77-ST-112", firmaId: "f3", surucu: "Emin Rəhimov", yuk: "Tikinti materialları", teyinat: "Ələt", novbeYeri: null, gelisVaxti: "04.07.2026 20:00", status: "Yolda", reysId: "r4", mebleg: 2400, odenis: "Ödənilib" },
  { id: "t11", nisan: "50-UV-334", firmaId: "f5", surucu: "Nurlan Əsgərov", yuk: "Kimyəvi məhsullar", teyinat: "Ələt", novbeYeri: null, gelisVaxti: "04.07.2026 19:30", status: "Yolda", reysId: "r4", mebleg: 2650, odenis: "Qismən" },
  { id: "t12", nisan: "90-WX-556", firmaId: "f6", surucu: "Cavid Kərimov", yuk: "Avtomobil hissələri", teyinat: "Ələt", novbeYeri: null, gelisVaxti: "03.07.2026 16:00", status: "Çatıb", reysId: "r5", mebleg: 1750, odenis: "Ödənilib" },
  { id: "t13", nisan: "10-YZ-778", firmaId: "f1", surucu: "Şahin Nəbiyev", yuk: "Metal konstruksiyalar", teyinat: "Ələt", novbeYeri: null, gelisVaxti: "03.07.2026 15:20", status: "Çatıb", reysId: "r5", mebleg: 2900, odenis: "Ödənilməyib" },
  { id: "t14", nisan: "60-AC-990", firmaId: "f6", surucu: "Elşən Tağıyev", yuk: "Taxta məmulatları", teyinat: "Türkmənbaşı", novbeYeri: 8, gelisVaxti: "05.07.2026 09:25", status: "Növbədə", reysId: null, mebleg: 2050, odenis: "Ödənilməyib" },
];

// ---------------------------------------------------------------------------
// Ödənişlər
// ---------------------------------------------------------------------------

export const odenisler: Odenis[] = [
  { id: "o1", qaimeNo: "QN-2607-001", tirNisan: "10-CD-456", firmaId: "f2", mebleg: 1980, tarix: "05.07.2026", status: "Ödənilib" },
  { id: "o2", qaimeNo: "QN-2607-002", tirNisan: "10-KL-890", firmaId: "f6", mebleg: 2050, tarix: "05.07.2026", status: "Ödənilib" },
  { id: "o3", qaimeNo: "QN-2607-003", tirNisan: "90-OP-678", firmaId: "f2", mebleg: 1980, tarix: "05.07.2026", status: "Ödənilib" },
  { id: "o4", qaimeNo: "QN-2607-004", tirNisan: "10-QR-901", firmaId: "f4", mebleg: 2150, tarix: "05.07.2026", status: "Ödənilib" },
  { id: "o5", qaimeNo: "QN-2607-005", tirNisan: "90-AB-123", firmaId: "f1", mebleg: 2150, tarix: "05.07.2026", status: "Ödənilməyib" },
  { id: "o6", qaimeNo: "QN-2607-006", tirNisan: "77-EF-789", firmaId: "f3", mebleg: 2400, tarix: "05.07.2026", status: "Ödənilməyib" },
  { id: "o7", qaimeNo: "QN-2607-007", tirNisan: "50-GH-234", firmaId: "f4", mebleg: 2650, tarix: "05.07.2026", status: "Qismən" },
  { id: "o8", qaimeNo: "QN-2607-008", tirNisan: "90-IJ-567", firmaId: "f5", mebleg: 1750, tarix: "05.07.2026", status: "Ödənilməyib" },
  { id: "o9", qaimeNo: "QN-2607-009", tirNisan: "60-MN-345", firmaId: "f1", mebleg: 2900, tarix: "05.07.2026", status: "Ödənilməyib" },
  { id: "o10", qaimeNo: "QN-2507-010", tirNisan: "10-YZ-778", firmaId: "f1", mebleg: 2900, tarix: "03.07.2026", status: "Ödənilməyib" },
  { id: "o11", qaimeNo: "QN-2507-011", tirNisan: "50-UV-334", firmaId: "f5", mebleg: 1325, tarix: "04.07.2026", status: "Qismən" },
  { id: "o12", qaimeNo: "QN-2507-012", tirNisan: "90-WX-556", firmaId: "f6", mebleg: 1750, tarix: "03.07.2026", status: "Ödənilib" },
];

// ---------------------------------------------------------------------------
// Köməkçi funksiyalar
// ---------------------------------------------------------------------------

export function formatManat(n: number): string {
  const sign = n < 0 ? "-" : "";
  return `${sign}${Math.abs(n).toLocaleString("az-AZ")} ₼`;
}

export function firmaAdi(firmaId: string): string {
  return firmalar.find((f) => f.id === firmaId)?.ad ?? "Naməlum";
}

export function reysAdi(reysId: string | null): string {
  if (!reysId) return "—";
  const r = reysler.find((x) => x.id === reysId);
  return r ? `${r.gemi} · ${r.marsrut}` : "—";
}

// Dashboard üçün hesablanmış göstəricilər
export function getStats() {
  const novbedeTir = tirlar.filter((t) => t.status === "Növbədə").length;
  const aktivReysler = reysler.filter((r) => r.status === "Yüklənir" || r.status === "Yolda").length;

  // Növbəti reys = ən yaxın "Yüklənir"/"Planlaşdırılıb" statuslu reys
  const novbetiReys =
    reysler.find((r) => r.status === "Yüklənir") ??
    reysler.find((r) => r.status === "Planlaşdırılıb");
  const qalanYer = novbetiReys ? novbetiReys.tutum - novbetiReys.yuklenmis : 0;

  const odenilmemisMebleg = odenisler
    .filter((o) => o.status !== "Ödənilib")
    .reduce((sum, o) => sum + o.mebleg, 0);

  const odenilmemisSayi = odenisler.filter((o) => o.status !== "Ödənilib").length;

  const yolaDusen = tirlar.filter((t) => t.status === "Yolda").length;

  const umumiMebleg = odenisler.reduce((sum, o) => sum + o.mebleg, 0);
  const yigilan = odenisler.filter((o) => o.status === "Ödənilib").reduce((sum, o) => sum + o.mebleg, 0);

  return {
    novbedeTir,
    aktivReysler,
    novbetiReys,
    qalanYer,
    odenilmemisMebleg,
    odenilmemisSayi,
    yolaDusen,
    firmaSayi: firmalar.length,
    umumiMebleg,
    yigilan,
  };
}
