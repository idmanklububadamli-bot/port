// Admin bölmələri üçün paylaşılan stil + başlıq (server komponent).
import { logout } from "@/app/actions/auth";

export const NAVY = "#0b1f33";
export const TEAL = "#0e8c86";

export const inputStyle: React.CSSProperties = {
  width: "100%", padding: "8px 10px", border: "1px solid #cfd9e2", borderRadius: 8,
  fontSize: 14, background: "#fff", color: NAVY,
};
export const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: "#4a5b6b", marginBottom: 4, display: "block" };
export const cardStyle: React.CSSProperties = { background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "18px 20px" };
export const th: React.CSSProperties = { textAlign: "left", fontSize: 11, letterSpacing: ".06em", textTransform: "uppercase", color: "#4a5b6b", fontWeight: 700, padding: "8px 10px", borderBottom: "1px solid #dbe3ea", whiteSpace: "nowrap" };
export const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #eef2f5", fontSize: 13.5, verticalAlign: "middle" };
export const btnTeal: React.CSSProperties = { background: TEAL, color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer" };
export const btnSil: React.CSSProperties = { background: "#fff", color: "#c23a2b", border: "1px solid #f0c8c2", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" };

export function AdminHeader({ eyebrow, title, alt, user }: { eyebrow: string; title: string; alt?: string; user?: { email: string; rol: string } | null }) {
  return (
    <header style={{ background: `linear-gradient(135deg, ${NAVY}, #10293f)`, color: "#eaf1f6", borderRadius: 16, padding: "clamp(20px,3vw,28px)", marginBottom: 22, position: "relative" }}>
      <p style={{ margin: 0, color: "#2fd0c6", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>{eyebrow}</p>
      <h1 style={{ margin: "8px 0 0", fontSize: "clamp(20px,3vw,28px)", fontWeight: 800, letterSpacing: "-.02em" }}>{title}</h1>
      {alt && <p style={{ margin: "6px 0 0", color: "#b7cad8", fontSize: 14 }}>{alt}</p>}
      <div style={{ position: "absolute", top: "clamp(20px,3vw,28px)", right: "clamp(20px,3vw,28px)", display: "flex", gap: 10, alignItems: "center" }}>
        <a href="/admin" style={{ color: "#b7cad8", textDecoration: "none", fontSize: 13 }}>← Admin</a>
        {user && <span style={{ color: "#b7cad8", fontSize: 12.5 }}>{user.email}</span>}
        <form action={logout}><button type="submit" style={{ background: "rgba(255,255,255,.12)", color: "#eaf1f6", border: "1px solid rgba(255,255,255,.25)", borderRadius: 9, padding: "7px 12px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Çıxış</button></form>
      </div>
    </header>
  );
}

export function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "clamp(20px,4vw,40px)" }}>{children}</div>
    </main>
  );
}
