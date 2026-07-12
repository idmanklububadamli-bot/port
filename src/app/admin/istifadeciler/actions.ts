"use server";

import { revalidatePath } from "next/cache";
import { panelUserYarat, panelUserRolDeyis, panelUserParolDeyis, panelUserSil } from "@/lib/auth-admin";
import type { Rol } from "@/lib/domain";

const R = "/admin/istifadeciler";

export async function userYaratAction(fd: FormData) {
  await panelUserYarat(String(fd.get("email")), String(fd.get("parol")), String(fd.get("rol")) as Rol);
  revalidatePath(R);
}
export async function userRolAction(fd: FormData) {
  await panelUserRolDeyis(String(fd.get("id")), String(fd.get("rol")) as Rol);
  revalidatePath(R);
}
export async function userParolAction(fd: FormData) {
  const parol = String(fd.get("parol"));
  if (parol.length >= 6) await panelUserParolDeyis(String(fd.get("id")), parol);
  revalidatePath(R);
}
export async function userSilAction(fd: FormData) {
  await panelUserSil(String(fd.get("id")));
  revalidatePath(R);
}
