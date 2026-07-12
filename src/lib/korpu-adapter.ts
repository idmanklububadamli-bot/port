// DB-dəki Tır qeydinin körpü sahələrini tarif mühərrikinin girişinə (KorpuGirisi) çevirir.
// Beləliklə tarif.ts Prisma-dan asılı qalmır, uyğunlaşdırma bir yerdə cəmlənir.

import { hesablaKorpuPulu, type KorpuGirisi, type KorpuNeticesi, type TexnikaNovu, type TarifConfig } from "./tarif";

/** Tır qeydinin körpü ilə əlaqəli sahələri (Prisma `Tir` modelinin alt çoxluğu). */
export interface KorpuSahaleri {
  korpuNovu: string; // tir | texnika | lowbed | yer_yuku | tehlukeli | gemi
  texnikaNovu?: string | null;
  qosqu?: boolean;
  uzunluq?: number | null;
  ikiQatDartma?: boolean;
  ikiQatSurucu?: boolean;
  dolu?: boolean | null;
  ton?: number | null;
  m2?: number | null;
  bizimLowbed?: boolean;
  idxal?: boolean;
  aciqYuk?: boolean;
  vip?: boolean;
}

/** Tır sahələrindən tarif mühərriki üçün diskriminasiya olunmuş giriş qurur. */
export function tirdenKorpuGirisi(t: KorpuSahaleri): KorpuGirisi {
  const umumi = { idxal: !!t.idxal, aciqYuk: !!t.aciqYuk, vip: !!t.vip };
  switch (t.korpuNovu) {
    case "tir":
      return { novu: "tir", qosqu: !!t.qosqu, uzunluq: t.uzunluq ?? undefined, ikiQatDartma: !!t.ikiQatDartma, ...umumi };
    case "texnika":
      return {
        novu: "texnika",
        tip: (t.texnikaNovu ?? "minik") as TexnikaNovu,
        ikiQatSurucu: !!t.ikiQatSurucu,
        ...umumi,
      };
    case "lowbed":
      return { novu: "lowbed", dolu: !!t.dolu, ton: t.ton ?? undefined, ...umumi };
    case "yer_yuku":
      return { novu: "yer_yuku", m2: t.m2 ?? 0, bizimLowbed: !!t.bizimLowbed, ...umumi };
    case "tehlukeli":
      return { novu: "tehlukeli", ...umumi };
    case "gemi":
      return { novu: "gemi", ...umumi };
    default:
      throw new Error(`Naməlum körpü növü: ${t.korpuNovu}`);
  }
}

/** Tır sahələrindən birbaşa körpü pulu nəticəsini hesablayır (tarif verilə bilər). */
export function tirinKorpuPulu(t: KorpuSahaleri, tarif?: TarifConfig): KorpuNeticesi {
  return hesablaKorpuPulu(tirdenKorpuGirisi(t), tarif);
}
