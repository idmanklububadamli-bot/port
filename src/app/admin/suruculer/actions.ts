"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

const R = "/admin/suruculer";
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const b = (fd: FormData, k: string) => fd.get(k) === "on";

export async function surucuYaratAction(fd: FormData) {
  const firmaId = s(fd, "firmaId");
  if (!s(fd, "ad")) throw new Error("Ad boş ola bilməz");
  const firma = await prisma.firma.findUnique({ where: { id: firmaId } });
  if (!firma) throw new Error("Firma tapılmadı");
  await prisma.surucu.create({
    data: {
      ad: s(fd, "ad"),
      sexsiyyet: s(fd, "sexsiyyet") || null,
      olke: s(fd, "olke") || null,
      telefon: s(fd, "telefon") || null,
      firmaId,
      sosialSigorta: b(fd, "sosialSigorta"),
      tehlukesizlikTelimi: b(fd, "tehlukesizlikTelimi"),
    },
  });
  revalidatePath(R);
}

export async function surucuYenileAction(fd: FormData) {
  await prisma.surucu.update({
    where: { id: s(fd, "id") },
    data: {
      ad: s(fd, "ad"),
      sexsiyyet: s(fd, "sexsiyyet") || null,
      olke: s(fd, "olke") || null,
      sosialSigorta: b(fd, "sosialSigorta"),
      tehlukesizlikTelimi: b(fd, "tehlukesizlikTelimi"),
    },
  });
  revalidatePath(R);
}

export async function surucuSilAction(fd: FormData) {
  const id = s(fd, "id");
  await prisma.tir.updateMany({ where: { surucuId: id }, data: { surucuId: null } });
  await prisma.surucu.delete({ where: { id } });
  revalidatePath(R);
}
