// Supabase Auth-da panel istifadəçilərini yaradır/yeniləyir (rol app_metadata-da).
// İşə salmaq:  npx tsx scripts/create-auth-users.mts
// Qeyd: gizli açar heç yerdə deyil — yalnız .env-dəki SUPABASE_SERVICE_ROLE_KEY işlədilir.
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const STAFF = [
  { email: "admin@liman.az", rol: "ADMIN" },
  { email: "operator@liman.az", rol: "OPERATOR" },
  { email: "maliyye@liman.az", rol: "FINANCE" },
  { email: "agent@liman.az", rol: "AGENT" },
  { email: "qapi@liman.az", rol: "GATE" },
];
const DEFAULT_PAROL = "liman2026";

const { data: list, error: le } = await admin.auth.admin.listUsers({ perPage: 200 });
if (le) throw le;

for (const s of STAFF) {
  const movcud = list.users.find((u) => u.email === s.email);
  if (movcud) {
    await admin.auth.admin.updateUserById(movcud.id, {
      password: DEFAULT_PAROL,
      email_confirm: true,
      app_metadata: { rol: s.rol },
    });
    console.log(`↻ yeniləndi  ${s.email}  (${s.rol})`);
  } else {
    const { error } = await admin.auth.admin.createUser({
      email: s.email,
      password: DEFAULT_PAROL,
      email_confirm: true,
      app_metadata: { rol: s.rol },
    });
    console.log(error ? `✗ ${s.email}: ${error.message}` : `＋ yaradıldı  ${s.email}  (${s.rol})`);
  }
}
console.log(`\nBütün istifadəçilər üçün parol: ${DEFAULT_PAROL}`);
