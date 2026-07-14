// Qeydiyyat / onboarding — validasiya, hazırlıq statusu (pure) və qeydiyyat funksiyaları (DB).
// APM Terminals "Self-Management Portal" məntiqi: tərəf sənədləri tam olmadan giriş almır.
import { prisma } from "./db";

// ---------------------------------------------------------------------------
// Pure validasiya və status (test olunandır, DB-siz)
// ---------------------------------------------------------------------------

export interface OnboardingStatus {
  hazir: boolean; // bütün tələblər ödənilib
  catismayan: string[]; // çatışmayan sənəd / addım adları
}

/** Azərbaycan VÖEN — 10 rəqəm. */
export function voenDuzgundurmu(voen: string): boolean {
  return /^\d{10}$/.test(voen.trim());
}

/** Firma onboarding-i: VÖEN + lisenziya + ticarət palatası çıxarışı tələb olunur. */
export function firmaOnboardingStatus(f: {
  voen?: string | null;
  lisenziya?: string | null;
  ticaretPalatasi?: string | null;
}): OnboardingStatus {
  const catismayan: string[] = [];
  if (!voenDuzgundurmu(f.voen ?? "")) catismayan.push("Düzgün VÖEN");
  if (!f.lisenziya?.trim()) catismayan.push("Fəaliyyət lisenziyası");
  if (!f.ticaretPalatasi?.trim()) catismayan.push("Ticarət palatası çıxarışı");
  return { hazir: catismayan.length === 0, catismayan };
}

/** Sürücü onboarding-i: şəxsiyyət + sosial sığorta + təhlükəsizlik təlimi. */
export function surucuOnboardingStatus(s: {
  sexsiyyet?: string | null;
  sosialSigorta: boolean;
  tehlukesizlikTelimi: boolean;
}): OnboardingStatus {
  const catismayan: string[] = [];
  if (!s.sexsiyyet?.trim()) catismayan.push("Şəxsiyyət vəsiqəsi");
  if (!s.sosialSigorta) catismayan.push("Sosial sığorta");
  if (!s.tehlukesizlikTelimi) catismayan.push("Təhlükəsizlik təlimi");
  return { hazir: catismayan.length === 0, catismayan };
}

/** Broker onboarding-i: vəsiqə + təsdiq. */
export function brokerOnboardingStatus(b: {
  vesiqe?: string | null;
  tesdiqlenib: boolean;
}): OnboardingStatus {
  const catismayan: string[] = [];
  if (!b.vesiqe?.trim()) catismayan.push("Broker vəsiqəsi");
  if (!b.tesdiqlenib) catismayan.push("Sənəd təsdiqi");
  return { hazir: catismayan.length === 0, catismayan };
}

// ---------------------------------------------------------------------------
// Qeydiyyat funksiyaları (validasiya + DB)
// ---------------------------------------------------------------------------

export async function firmaQeydiyyatEt(data: {
  ad: string;
  voen: string;
  elaqe: string;
  telefon: string;
  lisenziya?: string;
  ticaretPalatasi?: string;
}) {
  if (!data.ad.trim()) throw new Error("Firma adı boş ola bilməz");
  if (!voenDuzgundurmu(data.voen)) throw new Error("VÖEN 10 rəqəmdən ibarət olmalıdır");
  const movcud = await prisma.firma.findUnique({ where: { voen: data.voen } });
  if (movcud) throw new Error(`Bu VÖEN artıq qeydiyyatdadır: ${data.voen}`);
  return prisma.firma.create({ data });
}

export async function surucuQeydiyyatEt(data: {
  ad: string;
  firmaId: string;
  sexsiyyet?: string;
  telefon?: string;
  sosialSigorta?: boolean;
  tehlukesizlikTelimi?: boolean;
}) {
  if (!data.ad.trim()) throw new Error("Sürücü adı boş ola bilməz");
  const firma = await prisma.firma.findUnique({ where: { id: data.firmaId } });
  if (!firma) throw new Error("Firma tapılmadı");
  return prisma.surucu.create({ data });
}

export async function brokerQeydiyyatEt(data: {
  ad: string;
  vesiqe?: string;
  telefon?: string;
  email?: string;
  tesdiqlenib?: boolean;
}) {
  if (!data.ad.trim()) throw new Error("Broker adı boş ola bilməz");
  return prisma.broker.create({ data });
}
