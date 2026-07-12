// Cari giriş etmiş istifadəçi (server tərəf). Rol Supabase app_metadata-dan gəlir.
import { supabaseServer } from "./supabase/server";
import type { Rol } from "./domain";

export interface SessionUser {
  id: string;
  email: string;
  rol: Rol;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const rol = ((user.app_metadata as { rol?: string })?.rol as Rol) ?? "OPERATOR";
  return { id: user.id, email: user.email ?? "", rol };
}
