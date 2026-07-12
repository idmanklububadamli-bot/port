"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { brokerQeydiyyatEt } from "@/lib/onboarding";

const R = "/admin/brokerler";
const s = (fd: FormData, k: string) => (String(fd.get(k) ?? "").trim() || undefined);

export async function brokerYaratAction(fd: FormData) {
  await brokerQeydiyyatEt({
    ad: String(fd.get("ad") ?? ""),
    vesiqe: s(fd, "vesiqe"),
    telefon: s(fd, "telefon"),
    email: s(fd, "email"),
    tesdiqlenib: fd.get("tesdiqlenib") === "on",
  });
  revalidatePath(R);
}

export async function brokerYenileAction(fd: FormData) {
  await prisma.broker.update({
    where: { id: String(fd.get("id")) },
    data: {
      ad: String(fd.get("ad") ?? "").trim(),
      vesiqe: s(fd, "vesiqe") ?? null,
      telefon: s(fd, "telefon") ?? null,
      tesdiqlenib: fd.get("tesdiqlenib") === "on",
    },
  });
  revalidatePath(R);
}

export async function brokerSilAction(fd: FormData) {
  const id = String(fd.get("id"));
  await prisma.tir.updateMany({ where: { brokerId: id }, data: { brokerId: null } });
  await prisma.broker.delete({ where: { id } });
  revalidatePath(R);
}
