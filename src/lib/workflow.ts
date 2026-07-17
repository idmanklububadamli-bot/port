// Determinik mərhələ state-machine — çoxşöbəli axının ürəyi.
// Mərhələlər ATLANMASIN və hər keçid yalnız SƏLAHİYYƏTLİ rol tərəfindən edilsin deyə
// bütün keçidlər burada bir cədvəldə təsvir olunur. Server action-ları `keceBiler()`-i çağırır.
// Pure — DB-dən asılı deyil, test olunandır.

import type { Merhele, Rol } from "./domain";
import { icaze, type Icaze } from "./rbac";

/** İstiqamət: GEDEN = yükləmə axını, GELEN = buraxılış axını. */
export type Istiqamet = "GEDEN" | "GELEN";

/**
 * Gedən (yükləmə) pipeline sırası:
 *   Gəldi(qapı) → Gömrük → Park → Terminal → Növbə → Getdi(gəmiyə yükləndi)
 * (Ödəniş ayrıca Odenis.status ilə izlənir və yükləmə keçidində şərtdir — ayrı mərhələ deyil.)
 */
export const GEDEN_AXIN: Merhele[] = ["GELDI", "GOMRUK", "PARKOVKA", "TERMINAL", "NOVBEDE", "GETDI"];

/**
 * Gələn (buraxılış) axını: gəmidən düşüb parka → buraxılış (bütün ödənişlərdən sonra).
 */
export const GELEN_AXIN: Merhele[] = ["PARKOVKA", "GETDI"];

/** Bir keçidin tələb etdiyi icazə + etiket. */
interface KecidTerif {
  icaze: Icaze;
  ad: string;
}

/** "FROM>TO" → keçid tərifi (gedən axın). */
const GEDEN_KECIDLER: Record<string, KecidTerif> = {
  "GELDI>GOMRUK": { icaze: "gomruk:emeliyyat", ad: "Gömrük yoxlaması" },
  "GOMRUK>PARKOVKA": { icaze: "park:emeliyyat", ad: "Parka yerləşdir" },
  "PARKOVKA>TERMINAL": { icaze: "terminal:emeliyyat", ad: "Terminala keçir" },
  "TERMINAL>NOVBEDE": { icaze: "novbe:idareEt", ad: "Növbəyə sal" },
  "NOVBEDE>GETDI": { icaze: "yukleme:emeliyyat", ad: "Gəmiyə yüklə" },
};

/** "FROM>TO" → keçid tərifi (gələn axın). */
const GELEN_KECIDLER: Record<string, KecidTerif> = {
  "PARKOVKA>GETDI": { icaze: "buraxilis:emeliyyat", ad: "Buraxılışa icazə ver" },
};

function kecidler(istiqamet: Istiqamet): Record<string, KecidTerif> {
  return istiqamet === "GELEN" ? GELEN_KECIDLER : GEDEN_KECIDLER;
}

export function axin(istiqamet: Istiqamet): Merhele[] {
  return istiqamet === "GELEN" ? GELEN_AXIN : GEDEN_AXIN;
}

/** Verilmiş mərhələdən sonrakı (yalnız bir addım irəli) mərhələ — sonuncudursa null. */
export function sonrakiMerhele(m: Merhele, istiqamet: Istiqamet = "GEDEN"): Merhele | null {
  const a = axin(istiqamet);
  const i = a.indexOf(m);
  if (i < 0 || i >= a.length - 1) return null;
  return a[i + 1];
}

export interface KecidNeticesi {
  olar: boolean;
  sebeb?: string; // olmazsa səbəb
  ad?: string; // keçidin adı (olarsa)
  icaze?: Icaze; // tələb olunan icazə
}

/**
 * `rol` tırı `from` mərhələsindən `to` mərhələsinə keçirə bilərmi?
 * Qaydalar: (1) `to` məhz `from`-dan sonrakı addım olmalıdır (atlama qadağan),
 * (2) rol həmin keçidin icazəsinə sahib olmalıdır.
 */
export function keceBiler(from: Merhele, to: Merhele, rol: Rol, istiqamet: Istiqamet = "GEDEN"): KecidNeticesi {
  const acar = `${from}>${to}`;
  const terif = kecidler(istiqamet)[acar];
  if (!terif) {
    const gozlenen = sonrakiMerhele(from, istiqamet);
    return {
      olar: false,
      sebeb: gozlenen
        ? `Bu keçid mümkün deyil (${from} → ${to}). Növbəti icazəli mərhələ: ${gozlenen}.`
        : `${from} mərhələsindən irəli keçid yoxdur.`,
    };
  }
  if (!icaze(rol, terif.icaze)) {
    return { olar: false, sebeb: `Bu əməliyyat üçün səlahiyyətiniz yoxdur (${terif.ad}).`, ad: terif.ad, icaze: terif.icaze };
  }
  return { olar: true, ad: terif.ad, icaze: terif.icaze };
}

/** Verilmiş rolun bir mərhələdən edə biləcəyi növbəti keçid (varsa) — UI düymələri üçün. */
export function mumkunKecid(from: Merhele, rol: Rol, istiqamet: Istiqamet = "GEDEN"): (KecidNeticesi & { to: Merhele }) | null {
  const to = sonrakiMerhele(from, istiqamet);
  if (!to) return null;
  const n = keceBiler(from, to, rol, istiqamet);
  return { ...n, to };
}
