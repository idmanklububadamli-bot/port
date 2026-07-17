// Rol-əsaslı giriş nəzarəti (RBAC). Pure — DB-dən asılı deyil, test olunandır.
import type { Rol } from "./domain";

/** Sistem əməliyyatları (icazələr). */
export const ICAZE_SIYAHISI = [
  "firma:idareEt", // firma yarat / redaktə et
  "surucu:idareEt", // sürücü yarat / redaktə et
  "broker:idareEt", // gömrük brokeri yarat / təsdiqlə
  "reys:idareEt", // reys / gəmi yarat / planlaşdır (idarə qülləsi)
  "tir:qeydiyyat", // tırı qapıda qeydiyyat (giriş)
  "gate:giris", // qapı girişi / OCR skan
  "gomruk:emeliyyat", // gömrük mərhələsi keçidi
  "park:emeliyyat", // parka yerləşdirmə
  "terminal:emeliyyat", // terminala keçirmə
  "novbe:idareEt", // növbəni idarə et (sıra, mərhələ)
  "yukleme:emeliyyat", // gəmiyə yükləmə (boarding)
  "buraxilis:emeliyyat", // gələn maşının buraxılışı
  "odenis:qebul", // ödəniş qəbul et / qaimə bağla / borc
  "odenis:bax", // ödənişlərə bax
  "tarif:idareEt", // tarif cədvəlini dəyiş
  "hesabat:bax", // dashboard / hesabatlar
] as const;

export type Icaze = (typeof ICAZE_SIYAHISI)[number];

/**
 * Hər icazəyə hansı rolların sahib olduğu.
 * ADMIN bütün icazələrə sahibdir (aşağıda `icaze()` içində qısayol).
 * Prinsip: hər şöbə yalnız öz mərhələsini idarə edir; OPERATOR növbə+yükləmə koordinatorudur.
 */
export const ICAZELER: Record<Icaze, Rol[]> = {
  "firma:idareEt": ["OPERATOR"],
  "surucu:idareEt": ["OPERATOR"],
  "broker:idareEt": ["OPERATOR"],
  "reys:idareEt": ["CONTROL_TOWER"],
  "tir:qeydiyyat": ["GATE", "AGENT", "OPERATOR"],
  "gate:giris": ["GATE", "OPERATOR"],
  "gomruk:emeliyyat": ["GOMRUK", "OPERATOR"],
  "park:emeliyyat": ["PARK", "OPERATOR"],
  "terminal:emeliyyat": ["TERMINAL", "OPERATOR"],
  "novbe:idareEt": ["OPERATOR"],
  "yukleme:emeliyyat": ["OPERATOR"],
  "buraxilis:emeliyyat": ["OPERATOR", "PARK"],
  "odenis:qebul": ["FINANCE"],
  "odenis:bax": ["FINANCE", "OPERATOR", "CONTROL_TOWER"],
  "tarif:idareEt": [], // yalnız ADMIN
  "hesabat:bax": ["FINANCE", "OPERATOR", "CONTROL_TOWER"],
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
