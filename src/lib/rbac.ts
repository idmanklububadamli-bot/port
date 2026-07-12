// Rol-əsaslı giriş nəzarəti (RBAC). Pure — DB-dən asılı deyil, test olunandır.
import type { Rol } from "./domain";

/** Sistem əməliyyatları (icazələr). */
export const ICAZE_SIYAHISI = [
  "firma:idareEt", // firma yarat / redaktə et
  "surucu:idareEt", // sürücü yarat / redaktə et
  "broker:idareEt", // gömrük brokeri yarat / təsdiqlə
  "tir:qeydiyyat", // tırı növbəyə qeydiyyat
  "novbe:idareEt", // növbəni idarə et (sıra, mərhələ)
  "gate:giris", // qapı girişi / OCR skan
  "odenis:qebul", // ödəniş qəbul et / qaimə bağla
  "odenis:bax", // ödənişlərə bax
  "tarif:idareEt", // tarif cədvəlini dəyiş
  "hesabat:bax", // dashboard / hesabatlar
] as const;

export type Icaze = (typeof ICAZE_SIYAHISI)[number];

/**
 * Hər icazəyə hansı rolların sahib olduğu.
 * ADMIN bütün icazələrə sahibdir (aşağıda `icaze()` içində qısayol).
 */
export const ICAZELER: Record<Icaze, Rol[]> = {
  "firma:idareEt": ["OPERATOR"],
  "surucu:idareEt": ["OPERATOR"],
  "broker:idareEt": ["OPERATOR"],
  "tir:qeydiyyat": ["OPERATOR", "AGENT"],
  "novbe:idareEt": ["OPERATOR"],
  "gate:giris": ["GATE", "OPERATOR"],
  "odenis:qebul": ["FINANCE"],
  "odenis:bax": ["FINANCE", "OPERATOR"],
  "tarif:idareEt": [], // yalnız ADMIN
  "hesabat:bax": ["FINANCE", "OPERATOR"],
};

/** `rol` verilmiş əməliyyatı yerinə yetirə bilərmi? ADMIN həmişə bacarır. */
export function icaze(rol: Rol, action: Icaze): boolean {
  if (rol === "ADMIN") return true;
  return ICAZELER[action].includes(rol);
}

/** Verilmiş rolun bütün icazələri. */
export function rolunIcazeleri(rol: Rol): Icaze[] {
  return ICAZE_SIYAHISI.filter((a) => icaze(rol, a));
}
