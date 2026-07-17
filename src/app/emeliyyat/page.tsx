// Əməliyyat paneli — çoxşöbəli axın. Hər şöbə (rol) yalnız öz mərhələsindəki tırları
// növbəti mərhələyə keçirə bilir (state-machine + RBAC). Mərhələ atlana bilməz.
import { emeliyyatAxini } from "@/lib/queries";
import { getSessionUser } from "@/lib/auth-user";
import { MERHELE_AD, ROL_AD, type Merhele } from "@/lib/domain";
import { mumkunKecid } from "@/lib/workflow";
import { merheleIrelilet } from "@/app/reysler/[id]/actions";

export const dynamic = "force-dynamic";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

const MERHELE_RENG: Record<string, string> = {
  GELDI: "#8a6d3b", GOMRUK: "#0b6f9c", PARKOVKA: "#7a4fbf", TERMINAL: "#0e8c86",
};

function tarix(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

const th: React.CSSProperties = { textAlign: "left", fontSize: 10.5, letterSpacing: ".04em", textTransform: "uppercase", color: "#4a5b6b", fontWeight: 700, padding: "7px 8px", borderBottom: "2px solid #cfd9e2", whiteSpace: "nowrap", background: "#f7f9fb" };
const td: React.CSSProperties = { padding: "7px 8px", borderBottom: "1px solid #eef2f5", fontSize: 12.5, verticalAlign: "middle" };

export default async function EmeliyyatPage() {
  const user = await getSessionUser();
  const { qruplar, novbeSayi } = await emeliyyatAxini();

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "clamp(16px,3vw,36px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, fontSize: 13, color: "#4a5b6b" }}>
          <div style={{ display: "flex", gap: 14 }}>
            <a href="/novbe" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>← Növbə</a>
            <a href="/reysler" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>Reyslər</a>
          </div>
          <span>{user?.email} · <b>{user ? ROL_AD[user.rol] : ""}</b></span>
        </div>

        <header style={{ background: `linear-gradient(135deg, ${NAVY}, #10293f)`, color: "#eaf1f6", borderRadius: 16, padding: "clamp(20px,3vw,30px)", marginBottom: 18 }}>
          <p style={{ margin: 0, color: "#2fd0c6", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>ASCO · Əməliyyat axını</p>
          <h1 style={{ margin: "8px 0 0", fontSize: "clamp(22px,3.5vw,30px)", fontWeight: 800, letterSpacing: "-.02em" }}>Çoxşöbəli iş axını</h1>
          <p style={{ margin: "8px 0 0", color: "#b7cad8", fontSize: 14 }}>
            Gəldi (qapı) → Gömrük → Park → Terminal → Növbə → Gəmi. Hər şöbə yalnız öz mərhələsini irəli aparır.
          </p>
        </header>

        {/* Axın xəritəsi */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18, fontSize: 12 }}>
          {qruplar.map((q) => (
            <div key={q.merhele} style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 10, padding: "8px 12px", borderTop: `3px solid ${MERHELE_RENG[q.merhele]}` }}>
              <div style={{ color: "#4a5b6b", textTransform: "uppercase", fontSize: 10, letterSpacing: ".05em" }}>{MERHELE_AD[q.merhele as Merhele]}</div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{q.tirlar.length}</div>
            </div>
          ))}
          <div style={{ background: "#f4f6f8", border: "1px dashed #cfd9e2", borderRadius: 10, padding: "8px 12px" }}>
            <div style={{ color: "#4a5b6b", textTransform: "uppercase", fontSize: 10, letterSpacing: ".05em" }}>Növbədə</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#a15c00" }}>{novbeSayi}</div>
          </div>
        </div>

        {qruplar.map((q) => {
          const kecid = user ? mumkunKecid(q.merhele as Merhele, user.rol) : null;
          const parkaGedir = kecid?.to === "PARKOVKA";
          return (
            <section key={q.merhele} style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, marginBottom: 16, overflow: "hidden" }}>
              <div style={{ padding: "12px 18px", borderBottom: "1px solid #eef2f5", display: "flex", alignItems: "center", gap: 10, borderLeft: `4px solid ${MERHELE_RENG[q.merhele]}` }}>
                <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{MERHELE_AD[q.merhele as Merhele]}</h2>
                <span style={{ fontSize: 12, color: "#4a5b6b" }}>({q.tirlar.length})</span>
                {kecid && !kecid.olar && (
                  <span style={{ marginLeft: "auto", fontSize: 11.5, color: "#a15c00" }}>Növbəti addım ({MERHELE_AD[kecid.to]}) üçün səlahiyyətiniz yoxdur</span>
                )}
              </div>
              {q.tirlar.length === 0 ? (
                <p style={{ margin: 0, padding: "14px 18px", fontSize: 13, color: "#4a5b6b" }}>Bu mərhələdə tır yoxdur.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
                    <thead><tr>
                      <th style={th}>Nişan</th><th style={th}>Firma</th><th style={th}>Yük</th>
                      <th style={th}>Giriş</th><th style={th}>Park yeri</th><th style={{ ...th, textAlign: "right" }}>Əməliyyat</th>
                    </tr></thead>
                    <tbody>
                      {q.tirlar.map((t) => (
                        <tr key={t.id}>
                          <td style={{ ...td, fontFamily: "ui-monospace, monospace" }}>{t.nisan}{t.qosquNisan ? <span style={{ color: "#4a5b6b" }}> / {t.qosquNisan}</span> : ""}</td>
                          <td style={{ ...td, color: "#4a5b6b" }}>{t.firma.ad}</td>
                          <td style={td}>{t.yuk}</td>
                          <td style={{ ...td, color: "#4a5b6b", whiteSpace: "nowrap" }}>{tarix(t.gelisVaxti)}</td>
                          <td style={{ ...td, color: "#4a5b6b" }}>{t.parkYeri ?? "—"}</td>
                          <td style={{ ...td, textAlign: "right", whiteSpace: "nowrap" }}>
                            {kecid && kecid.olar ? (
                              <form action={merheleIrelilet} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                                <input type="hidden" name="tirId" value={t.id} />
                                {parkaGedir && <input name="parkYeri" placeholder="Park yeri" style={{ width: 90, padding: "5px 8px", border: "1px solid #cfd9e2", borderRadius: 7, fontSize: 12 }} />}
                                <button type="submit" style={{ background: TEAL, color: "#fff", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>
                                  → {MERHELE_AD[kecid.to]}
                                </button>
                              </form>
                            ) : (
                              <span style={{ color: "#c0cad3", fontSize: 12 }}>—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })}

        <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "#4a5b6b" }}>
          Növbədəki <b>{novbeSayi}</b> tır reys manifestində gəmiyə yüklənir (<a href="/reysler" style={{ color: TEAL }}>Reyslər</a>).
        </p>
      </div>
    </main>
  );
}
