// Panel istifadəçilərinin idarəsi — Supabase Auth admin API (service_role, YALNIZ server).
import { createClient } from "@supabase/supabase-js";
import type { Rol } from "./domain";

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

export interface PanelUser {
  id: string;
  email: string;
  rol: Rol;
  yaradilib: string; // ISO tarix
}

export async function panelUserleri(): Promise<PanelUser[]> {
  const admin = adminClient();
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 200 });
  if (error) throw error;
  return data.users
    .map((u) => ({
      id: u.id,
      email: u.email ?? "",
      rol: ((u.app_metadata as { rol?: string })?.rol as Rol) ?? "OPERATOR",
      yaradilib: u.created_at ?? "",
    }))
    .sort((a, b) => a.email.localeCompare(b.email));
}

export async function panelUserYarat(email: string, parol: string, rol: Rol) {
  const admin = adminClient();
  const { error } = await admin.auth.admin.createUser({
    email: email.trim(),
    password: parol,
    email_confirm: true,
    app_metadata: { rol },
  });
  if (error) throw new Error(error.message);
}

export async function panelUserRolDeyis(id: string, rol: Rol) {
  const admin = adminClient();
  const { error } = await admin.auth.admin.updateUserById(id, { app_metadata: { rol } });
  if (error) throw new Error(error.message);
}

export async function panelUserParolDeyis(id: string, parol: string) {
  const admin = adminClient();
  const { error } = await admin.auth.admin.updateUserById(id, { password: parol });
  if (error) throw new Error(error.message);
}

export async function panelUserSil(id: string) {
  const admin = adminClient();
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) throw new Error(error.message);
}
