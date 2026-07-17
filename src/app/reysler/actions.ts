"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { telebIcaze } from "@/lib/auth-guard";

/** Yeni reys (bərə səfəri) yarat — yalnız İdarə qülləsi (reys:idareEt). */
export async function reysYarat(fd: FormData) {
  await telebIcaze("reys:idareEt");
  const s = (k: string) => String(fd.get(k) ?? "").trim();

  const gemi = s("gemi");
  const marsrut = s("marsrut");
  const istiqamet = s("istiqamet") === "GELEN" ? "GELEN" : "GEDEN";
  const tutum = Number(s("tutum")) || 0;
  const cixisRaw = s("cixisTarixi");

  if (!gemi) throw new Error("Gəmi seçilməlidir");
  if (!marsrut) throw new Error("Marşrut seçilməlidir");
  if (tutum <= 0) throw new Error("Tutum düzgün daxil edilməlidir");
  const cixisTarixi = cixisRaw ? new Date(cixisRaw) : new Date();
  if (Number.isNaN(cixisTarixi.getTime())) throw new Error("Çıxış tarixi düzgün deyil");

  const reys = await prisma.reys.create({
    data: { gemi, marsrut, istiqamet, tutum, cixisTarixi, status: "PLANLASDIRILIB" },
  });

  revalidatePath("/reysler");
  redirect(`/reysler/${reys.id}`);
}
