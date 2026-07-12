// Gələn gəmi (buraxılış) görünüşü — məlumat kassadan alınıb daxil edilir.
import type { reysManifest } from "@/lib/queries";
import { buraxilisStatusu } from "@/lib/queries";
import { CapButton } from "@/components/CapButton";
import { gelenMasinElaveEt, hamisiniOde, hamisiniBorcaYaz, buraxilisIcaze } from "@/app/reysler/[id]/actions";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

type Reys = NonNullable<Awaited<ReturnType<typeof reysManifest>>>;
type Firma = { id: string; ad: string };

function usd(x: number) {
  const [t, k] = x.toFixed(2).split(".");
  return `${t.replace(/\B(?=(\d{3})+(?!\d))/g, " ")},${k} $`;
}
function tarix(d: Date) {
  const p = (v: number) => String(v).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
const ODENIS_AD: Record<string, string> = { GEMI_DASIMA: "Gəmi", KORPU: "Körpü", PARK: "Park", TEXNIKA: "Texnika", BILET: "Bilet" };

const inp: React.CSSProperties = { width: "100%", padding: "8px 10px", border: "1px solid #cfd9e2", borderRadius: 8, fontSize: 14, background: "#fff", color: NAVY };
const lab: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: "#4a5b6b", marginBottom: 4, display: "block" };
const th: React.CSSProperties = { textAlign: "left", fontSize: 10.5, letterSpacing: ".04em", textTransform: "uppercase", color: "#4a5b6b", fontWeight: 700, padding: "8px 8px", borderBottom: "2px solid #cfd9e2", whiteSpace: "nowrap" };
const td: React.CSSProperties = { padding: "8px 8px", borderBottom: "1px solid #eef2f5", fontSize: 12.5, verticalAlign: "top" };

export function GelenReysView({ reys, firmalar, brokerlar, user }: { reys: Reys; firmalar: Firma[]; brokerlar: Firma[]; user: { email: string; rol: string } | null }) {
  const masinlar = reys.tirlar;
  const parkda = masinlar.filter((m) => m.merhele !== "GETDI").length;

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <style>{`@media print { .no-print { display:none !important; } main { background:#fff !important; } .sheet { box-shadow:none !important; } }`}</style>
      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "clamp(16px,3vw,32px)" }}>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, fontSize: 13, color: "#4a5b6b" }}>
          <a href="/reysler" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>← Reyslər</a>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}><span>{user?.email}</span><CapButton /></div>
        </div>

        {/* Sənəd */}
        <div className="sheet" style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "clamp(18px,3vw,28px)", boxShadow: "0 8px 24px rgba(11,31,51,.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: `3px solid ${NAVY}`, paddingBottom: 14, marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
            <div>
              <p style={{ margin: 0, fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase", color: TEAL, fontWeight: 700 }}>ASCO Xəzər bərə limanı · GƏLƏN</p>
              <h1 style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 800, letterSpacing: "-.02em" }}>Gələn gəmi — buraxılış</h1>
              <p style={{ margin: "6px 0 0", fontSize: 14, color: "#4a5b6b" }}>Gəmi: <b style={{ color: NAVY }}>{reys.gemi}</b> · {reys.marsrut}</p>
            </div>
            <div style={{ textAlign: "right", fontSize: 13, color: "#4a5b6b" }}>
              <div>Gəliş: <b style={{ color: NAVY }}>{tarix(reys.cixisTarixi)}</b></div>
              <div style={{ marginTop: 3 }}>Status: <b style={{ color: NAVY }}>{reys.status}</b></div>
              <div style={{ marginTop: 3 }}>Parkda: <b style={{ color: NAVY }}>{parkda}</b> / {masinlar.length}</div>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 860 }}>
              <thead><tr>
                <th style={th}>№</th><th style={th}>Nişan</th><th style={th}>Firma / broker</th><th style={th}>Yük</th>
                <th style={th}>Ödənişlər</th><th style={{ ...th, textAlign: "right" }}>Cəm</th><th style={th}>Vəziyyət</th><th style={{ ...th }} className="no-print">Əməliyyat</th>
              </tr></thead>
              <tbody>
                {masinlar.length === 0 && <tr><td style={{ ...td, textAlign: "center", color: "#4a5b6b", padding: 24 }} colSpan={8}>Hələ maşın əlavə olunmayıb.</td></tr>}
                {masinlar.map((m, i) => {
                  const st = buraxilisStatusu(m);
                  const buraxilib = m.merhele === "GETDI";
                  return (
                    <tr key={m.id}>
                      <td style={td}>{i + 1}</td>
                      <td style={{ ...td, fontFamily: "ui-monospace, monospace" }}>{m.nisan}{m.qosquNisan ? <><br /><span style={{ color: "#4a5b6b" }}>{m.qosquNisan}</span></> : ""}</td>
                      <td style={td}>{m.firma.ad}{m.broker ? <><br /><span style={{ color: "#4a5b6b", fontSize: 11 }}>broker: {m.broker.ad}</span></> : ""}</td>
                      <td style={td}>{m.yuk}</td>
                      <td style={td}>{m.odenisler.map((o) => `${ODENIS_AD[o.novu] ?? o.novu}: ${usd(o.mebleg)}`).join(" · ") || "—"}</td>
                      <td style={{ ...td, textAlign: "right", fontFamily: "ui-monospace, monospace", whiteSpace: "nowrap" }}>{usd(st.cem)}</td>
                      <td style={td}>
                        {buraxilib ? <span style={{ color: "#0e8c86", fontWeight: 700, fontSize: 11 }}>Buraxılıb</span>
                          : <span style={{ color: st.eligible ? (st.borcVar ? "#0b6f9c" : "#0e8c86") : "#c23a2b", fontWeight: 700, fontSize: 11 }}>{st.etiket}</span>}
                      </td>
                      <td style={{ ...td, textAlign: "right", whiteSpace: "nowrap" }} className="no-print">
                        {buraxilib ? <span style={{ color: "#4a5b6b", fontSize: 12 }}>✓</span> : st.eligible ? (
                          <form action={buraxilisIcaze} style={{ display: "inline" }}>
                            <input type="hidden" name="tirId" value={m.id} /><input type="hidden" name="reysId" value={reys.id} />
                            <button type="submit" style={{ background: TEAL, color: "#fff", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>Buraxılışa icazə ver</button>
                          </form>
                        ) : (
                          <div style={{ display: "inline-flex", gap: 6 }}>
                            <form action={hamisiniOde} style={{ display: "inline" }}><input type="hidden" name="tirId" value={m.id} /><input type="hidden" name="reysId" value={reys.id} /><button type="submit" style={{ background: "#0e8c86", color: "#fff", border: "none", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Hamısını ödə</button></form>
                            <form action={hamisiniBorcaYaz} style={{ display: "inline" }}><input type="hidden" name="tirId" value={m.id} /><input type="hidden" name="reysId" value={reys.id} /><button type="submit" style={{ background: "#fff", color: "#0b6f9c", border: "1px solid #bcd7e6", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Broker borcu</button></form>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kassadan maşın əlavə et (çapda gizli) */}
        <div className="no-print" style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "18px 20px", marginTop: 18 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 800 }}>Kassadan maşın əlavə et</h2>
          <p style={{ margin: "0 0 14px", fontSize: 12.5, color: "#4a5b6b" }}>Gələn gəminin siyahısı və ödənişləri kassadan alınıb daxil edilir.</p>
          <form action={gelenMasinElaveEt} style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, alignItems: "end" }}>
            <input type="hidden" name="reysId" value={reys.id} />
            <div><label style={lab}>Nişan (dartıcı) *</label><input name="nisan" required placeholder="90-AB-123" style={inp} /></div>
            <div><label style={lab}>Qoşqu nömrəsi</label><input name="qosquNisan" placeholder="90-CD-456" style={inp} /></div>
            <div><label style={lab}>Firma *</label><select name="firmaId" required style={inp}>{firmalar.map((f) => <option key={f.id} value={f.id}>{f.ad}</option>)}</select></div>
            <div><label style={lab}>Broker</label><select name="brokerId" style={inp} defaultValue=""><option value="">Broker yoxdur</option>{brokerlar.map((b) => <option key={b.id} value={b.id}>{b.ad}</option>)}</select></div>
            <div style={{ gridColumn: "span 2" }}><label style={lab}>Yükün tərkibi</label><input name="yuk" placeholder="məs. Tekstil" style={inp} /></div>
            <div><label style={lab}>Gəmi pulu ($)</label><input name="gemiPulu" type="number" step="any" min="0" defaultValue="0" style={inp} /></div>
            <div><label style={lab}>Körpü pulu ($)</label><input name="korpuPulu" type="number" step="any" min="0" defaultValue="0" style={inp} /></div>
            <div><label style={lab}>Park pulu — gecikmə ($)</label><input name="parkPulu" type="number" step="any" min="0" defaultValue="0" style={inp} /></div>
            <button type="submit" style={{ background: TEAL, color: "#fff", border: "none", borderRadius: 9, padding: "9px 16px", fontSize: 14, fontWeight: 700, cursor: "pointer", gridColumn: "span 1", height: 38 }}>Əlavə et</button>
          </form>
        </div>
      </div>
    </main>
  );
}
