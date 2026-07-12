"use server";

import { revalidatePath } from "next/cache";
import { tarifYaz } from "@/lib/tarif-db";
import { DEFAULT_TARIF } from "@/lib/tarif";

const SCALAR_ACARLAR = [
  "metrTarifi", "tirUzunluq", "qosquUzunluq", "dartmaBaza", "idxalFaiz", "aciqFaiz",
  "vipBaza", "tehlukeliBaza", "cenElave", "gemi", "yerM2", "yerLowbedXidmeti", "lowbedBos",
] as const;

export async function tarifYazAction(formData: FormData) {
  const num = (k: string) => Number(formData.get(k));

  const scalars: Record<string, number> = {};
  for (const k of SCALAR_ACARLAR) scalars[k] = num(k);

  const texnika = Object.keys(DEFAULT_TARIF.texnika).map((tip) => ({
    tip,
    korpu: num(`tex_${tip}_korpu`),
    surucu: num(`tex_${tip}_surucu`),
  }));

  const tierCount = num("tierCount");
  const tierler = [];
  for (let i = 0; i < tierCount; i++) {
    tierler.push({ maxTon: num(`tier_${i}_maxTon`), mebleg: num(`tier_${i}_mebleg`) });
  }

  await tarifYaz({ scalars, texnika, tierler });
  revalidatePath("/admin/tarif");
  revalidatePath("/novbe/yeni");
}
