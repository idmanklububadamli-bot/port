// Admin ana səhifə — bölmələr + çıxış. Giriş/rol middleware ilə qorunur.
import { getSessionUser } from "@/lib/auth-user";
import { logout } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

const BOLMELER: { href: string; ad: string; tesvir: string; hazir: boolean }[] = [
  { href: "/admin/tarif", ad: "Tarif", tesvir: "Körpü rüsumu rate-lərini redaktə et", hazir: true },
  { href: "/admin/istifadeciler", ad: "İstifadəçilər", tesvir: "Panel istifadəçiləri və rollar", hazir: true },
  { href: "/admin/brokerler", ad: "Brokerlər", tesvir: "Gömrük brokeri əlavə / təsdiq", hazir: true },
  { href: "/admin/firmalar", ad: "Firmalar", tesvir: "Nəqliyyat firmaları", hazir: true },
  { href: "/admin/suruculer", ad: "Sürücülər", tesvir: "Sürücü qeydiyyatı", hazir: true },
];

export default async function AdminHome() {
  const user = await getSessionUser();

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "clamp(20px,4vw,44px)" }}>
        <header style={{ background: `linear-gradient(135deg, ${NAVY}, #10293f)`, color: "#eaf1f6", borderRadius: 16, padding: "clamp(22px,3.5vw,32px)", marginBottom: 24, position: "relative" }}>
          <p style={{ margin: 0, color: "#2fd0c6", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>Admin panel</p>
          <h1 style={{ margin: "10px 0 0", fontSize: "clamp(22px,3.5vw,32px)", fontWeight: 800, letterSpacing: "-.02em" }}>İdarəetmə</h1>
          <p style={{ margin: "8px 0 0", color: "#b7cad8" }}>{user?.email} · {user?.rol}</p>
          <form action={logout} style={{ position: "absolute", top: "clamp(22px,3.5vw,32px)", right: "clamp(22px,3.5vw,32px)" }}>
            <button type="submit" style={{ background: "rgba(255,255,255,.12)", color: "#eaf1f6", border: "1px solid rgba(255,255,255,.25)", borderRadius: 9, padding: "8px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Çıxış</button>
          </form>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
          {BOLMELER.map((b) => {
            const inner = (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{b.ad}</h2>
                  {!b.hazir && <span style={{ fontSize: 10.5, fontWeight: 700, color: "#a15c00", background: "#fbeed4", padding: "3px 8px", borderRadius: 999 }}>TEZLİKLƏ</span>}
                </div>
                <p style={{ margin: "6px 0 0", fontSize: 13, color: "#4a5b6b" }}>{b.tesvir}</p>
              </>
            );
            const style: React.CSSProperties = {
              display: "block", textDecoration: "none", color: NAVY,
              background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "18px 20px",
              opacity: b.hazir ? 1 : 0.6, cursor: b.hazir ? "pointer" : "default",
              borderLeft: b.hazir ? `4px solid ${TEAL}` : "4px solid #dbe3ea",
            };
            return b.hazir ? <a key={b.ad} href={b.href} style={style}>{inner}</a> : <div key={b.ad} style={style}>{inner}</div>;
          })}
        </div>

        <p style={{ marginTop: 22, fontSize: 13 }}>
          <a href="/novbe" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>→ İşçi paneli (növbə)</a>
        </p>
      </div>
    </main>
  );
}
