"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { firmaQeydiyyatEt } from "@/lib/onboarding";

const R = "/admin/firmalar";
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function firmaYaratAction(fd: FormData) {
  await firmaQeydiyyatEt({
    ad: s(fd, "ad"),
    voen: s(fd, "voen"),
    elaqe: s(fd, "elaqe"),
    telefon: s(fd, "telefon"),
    lisenziya: s(fd, "lisenziya") || undefined,
    ticaretPalatasi: s(fd, "ticaretPalatasi") || undefined,
  });
  revalidatePath(R);
}

export async function firmaYenileAction(fd: FormData) {
  await prisma.firma.update({
    where: { id: s(fd, "id") },
    data: {
      ad: s(fd, "ad"),
      lisenziya: s(fd, "lisenziya") || null,
      ticaretPalatasi: s(fd, "ticaretPalatasi") || null,
      balans: Number(fd.get("balans")) || 0,
    },
  });
  revalidatePath(R);
}

export async function firmaSilAction(fd: FormData) {
  const id = s(fd, "id");
  const [tir, surucu] = await Promise.all([
    prisma.tir.count({ where: { firmaId: id } }),
    prisma.surucu.count({ where: { firmaId: id } }),
  ]);
  if (tir > 0 || surucu > 0) throw new Error("Bu firmanın tırları/sürücüləri var — əvvəlcə onları silin.");
  await prisma.firma.delete({ where: { id } });
  revalidatePath(R);
}
