// Reyslər siyahısı — hər reysin manifestinə keçid.
import { reyslerSiyahi } from "@/lib/queries";
import { getSessionUser } from "@/lib/auth-user";
import { icaze } from "@/lib/rbac";
import { GEMILER, MARSRUTLAR } from "@/lib/domain";
import { reysYarat } from "./actions";

export const dynamic = "force-dynamic";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

const STATUS_RENG: Record<string, { c: string; b: string; l: string }> = {
  PLANLASDIRILIB: { c: "#56687a", b: "#e7edf2", l: "Planlaşdırılıb" },
  YUKLENIR: { c: "#a15c00", b: "#fbeed4", l: "Yüklənir" },
  YOLDA: { c: "#0e8c86", b: "#dcf1ef", l: "Yolda" },
  TAMAMLANIB: { c: "#4a5b6b", b: "#e7edf2", l: "Tamamlanıb" },
};

function tarix(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

const inp: React.CSSProperties = { padding: "8px 10px", border: "1px solid #cfd9e2", borderRadius: 8, fontSize: 13.5, color: NAVY, background: "#fff" };

export default async function ReyslerPage() {
  const [reysler, user] = await Promise.all([reyslerSiyahi(), getSessionUser()]);
  const reysYarada = !!user && icaze(user.rol, "reys:idareEt");

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "clamp(20px,4vw,44px)" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 14, alignItems: "center", marginBottom: 12, fontSize: 13, color: "#4a5b6b" }}>
          <a href="/novbe" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>← Növbə</a>
          <span>{user?.email} · {user?.rol}</span>
        </div>

        <header style={{ background: `linear-gradient(135deg, ${NAVY}, #10293f)`, color: "#eaf1f6", borderRadius: 16, padding: "clamp(22px,3.5vw,32px)", marginBottom: 24 }}>
          <p style={{ margin: 0, color: "#2fd0c6", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>ASCO · Reyslər</p>
          <h1 style={{ margin: "10px 0 0", fontSize: "clamp(24px,4vw,32px)", fontWeight: 800, letterSpacing: "-.02em" }}>Bərə reysləri</h1>
          <p style={{ margin: "8px 0 0", color: "#b7cad8" }}>Hər reys üçün yük manifestini aç, tırları təyin et.</p>
        </header>

        {/* Yeni reys — yalnız İdarə qülləsi (Control Tower) */}
        {reysYarada && (
          <details style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "14px 18px", marginBottom: 20 }}>
            <summary style={{ cursor: "pointer", fontWeight: 800, fontSize: 15, color: NAVY }}>+ Yeni reys yarat</summary>
            <form action={reysYarat} style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14, alignItems: "flex-end" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4a5b6b" }}>Gəmi
                <select name="gemi" required style={inp}>{GEMILER.map((g) => <option key={g} value={g}>{g}</option>)}</select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4a5b6b" }}>Marşrut
                <select name="marsrut" required style={inp}>{MARSRUTLAR.map((m) => <option key={m} value={m}>{m}</option>)}</select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4a5b6b" }}>İstiqamət
                <select name="istiqamet" style={inp}>
                  <option value="GEDEN">↑ Gedən (yükləmə)</option>
                  <option value="GELEN">↓ Gələn (buraxılış)</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4a5b6b" }}>Çıxış tarixi
                <input type="datetime-local" name="cixisTarixi" required style={inp} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4a5b6b" }}>Tutum (tır)
                <input type="number" name="tutum" min={1} defaultValue={50} required style={{ ...inp, width: 90 }} />
              </label>
              <button type="submit" style={{ background: TEAL, color: "#fff", border: "none", borderRadius: 8, padding: "10px 18px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Yarat</button>
            </form>
          </details>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
          {reysler.map((r) => {
            const st = STATUS_RENG[r.status] ?? STATUS_RENG.PLANLASDIRILIB;
            const dolu = r._count.tirlar;
            return (
              <a key={r.id} href={`/reysler/${r.id}`} style={{ display: "block", textDecoration: "none", color: NAVY, background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "18px 20px", borderLeft: `4px solid ${TEAL}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{r.gemi}</h2>
                  <span style={{ color: st.c, background: st.b, fontSize: 11, fontWeight: 700, padding: "4px 9px", borderRadius: 999 }}>{st.l}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 700, padding: "3px 8px", borderRadius: 999, ...(r.istiqamet === "GELEN" ? { color: "#0b6f9c", background: "#dceaf2" } : { color: "#0e8c86", background: "#dcf1ef" }) }}>
                    {r.istiqamet === "GELEN" ? "↓ Gələn" : "↑ Gedən"}
                  </span>
                  <span style={{ fontSize: 14, color: "#4a5b6b" }}>{r.marsrut}</span>
                </div>
                <p style={{ margin: "10px 0 0", fontSize: 13, color: "#4a5b6b" }}>Çıxış: <b style={{ color: NAVY }}>{tarix(r.cixisTarixi)}</b></p>
                <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "#4a5b6b" }}>Yükləmə: <b style={{ color: NAVY, fontVariantNumeric: "tabular-nums" }}>{dolu} / {r.tutum}</b></span>
                  <span style={{ color: TEAL, fontSize: 13, fontWeight: 700 }}>Manifest →</span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </main>
  );
}
