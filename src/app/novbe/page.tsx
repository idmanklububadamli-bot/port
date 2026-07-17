// Canlı növbə + onboarding səhifəsi — Prisma bazasından real data (server component).
import { novbedekiTirlar, dashboardStats, onboardingXulasesi } from "@/lib/queries";
import { getSessionUser } from "@/lib/auth-user";
import { logout } from "@/app/actions/auth";

export const dynamic = "force-dynamic"; // hər dəfə bazadan oxu

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

// Determinik format (locale-dan asılı deyil) — hydration uyğunsuzluğunu önləyir.
function usd(n: number) {
  const [tam, kesr] = n.toFixed(2).split(".");
  return `${tam.replace(/\B(?=(\d{3})+(?!\d))/g, " ")},${kesr} $`;
}

const tesnifatReng: Record<string, { c: string; b: string }> = {
  VIP: { c: "#b7791f", b: "#fdf3dc" },
  TECILI: { c: "#c23a2b", b: "#fbe6e2" },
  NORMAL: { c: "#56687a", b: "#e7edf2" },
};
const tesnifatAd: Record<string, string> = { VIP: "VIP", TECILI: "Təcili", NORMAL: "Normal" };

function Pill({ text, c, b }: { text: string; c: string; b: string }) {
  return (
    <span style={{ color: c, background: b, fontWeight: 700, fontSize: 11, padding: "5px 9px", borderRadius: 999, whiteSpace: "nowrap" }}>
      {text}
    </span>
  );
}

export default async function NovbePage() {
  const [novbe, stats, onboarding, user] = await Promise.all([
    novbedekiTirlar(),
    dashboardStats(),
    onboardingXulasesi(),
    getSessionUser(),
  ]);

  const kpis = [
    { n: String(stats.novbedeTir), l: "Növbədə tır" },
    { n: String(stats.firmaSayi), l: "Qeydiyyatlı firma" },
    { n: String(stats.aktivReysler), l: "Aktiv reys" },
    { n: usd(stats.umumiMebleg), l: "Ümumi körpü pulu", teal: true },
    { n: usd(stats.yigilan), l: "Yığılan", teal: true },
    { n: `${usd(stats.odenilmemisMebleg)} · ${stats.odenilmemisSayi}`, l: "Ödənilməmiş" },
  ];

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "clamp(20px,4vw,44px)" }}>
        {/* İstifadəçi zolağı */}
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 14, marginBottom: 12, fontSize: 13, color: "#4a5b6b" }}>
          <a href="/emeliyyat" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>Əməliyyat axını</a>
          <a href="/reyestr" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>Reyestr</a>
          <a href="/reysler" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>Reyslər / Manifest</a>
          {user?.rol === "ADMIN" && <a href="/admin" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>Admin panel</a>}
          <span>{user?.email} · {user?.rol}</span>
          <form action={logout}><button type="submit" style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 8, padding: "6px 12px", fontSize: 13, fontWeight: 600, color: NAVY, cursor: "pointer" }}>Çıxış</button></form>
        </div>
        {/* Header */}
        <header style={{ background: `linear-gradient(135deg, ${NAVY}, #10293f)`, color: "#eaf1f6", borderRadius: 16, padding: "clamp(22px,3.5vw,34px)", position: "relative" }}>
          <p style={{ margin: 0, color: "#2fd0c6", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>
            ASCO · Xəzər bərə limanı
          </p>
          <h1 style={{ margin: "10px 0 0", fontSize: "clamp(24px,4vw,34px)", fontWeight: 800, letterSpacing: "-.02em" }}>Növbə · canlı</h1>
          <p style={{ margin: "10px 0 0", color: "#b7cad8", maxWidth: "58ch" }}>
            Bazadan real data (Prisma · SQLite). Körpü pulu qeydiyyatda avtomatik hesablanır;
            növbə prioriteti VIP → Təcili → Normal.
          </p>
          <a href="/novbe/yeni" style={{ position: "absolute", top: "clamp(22px,3.5vw,34px)", right: "clamp(22px,3.5vw,34px)", background: TEAL, color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 14, padding: "10px 16px", borderRadius: 9 }}>
            ＋ Yeni giriş
          </a>
        </header>

        {/* KPI */}
        <section style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12 }}>
          {kpis.map((k) => (
            <div key={k.l} style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-.02em", fontVariantNumeric: "tabular-nums", color: k.teal ? TEAL : NAVY }}>{k.n}</div>
              <div style={{ marginTop: 6, fontSize: 12.5, color: "#4a5b6b" }}>{k.l}</div>
            </div>
          ))}
        </section>

        {/* Növbə cədvəli */}
        <h2 style={{ margin: "34px 0 12px", fontSize: 13, letterSpacing: ".14em", textTransform: "uppercase", color: "#4a5b6b" }}>Növbə — prioritet sıralı</h2>
        <div style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 660 }}>
              <thead>
                <tr>
                  {["№", "Təsnifat", "Nişan", "Firma", "Yük", "Körpü pulu", "Ödəniş"].map((h, i) => (
                    <th key={h} style={{ textAlign: i >= 5 ? "right" : "left", fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase", color: "#4a5b6b", fontWeight: 700, padding: "12px 14px", borderBottom: "1px solid #dbe3ea", background: "#f7f9fb" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {novbe.map((t) => {
                  const tr = tesnifatReng[t.tesnifat] ?? tesnifatReng.NORMAL;
                  const korpu = t.odenisler.find((o) => o.novu === "KORPU");
                  const odenilib = korpu?.status === "ODENILIB";
                  return (
                    <tr key={t.id} style={{ background: t.tesnifat === "VIP" ? "#fefaf0" : undefined }}>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #eef2f5", fontFamily: "ui-monospace, monospace", fontWeight: 700, color: "#4a5b6b" }}>{t.novbeYeri ?? "—"}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #eef2f5" }}><Pill text={tesnifatAd[t.tesnifat] ?? t.tesnifat} c={tr.c} b={tr.b} /></td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #eef2f5", fontFamily: "ui-monospace, monospace", fontWeight: 600, fontSize: 13.5 }}>{t.nisan}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #eef2f5", fontSize: 13.5, color: "#4a5b6b" }}>{t.firma.ad}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #eef2f5", fontSize: 13.5 }}>{t.yuk}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #eef2f5", textAlign: "right", fontFamily: "ui-monospace, monospace", fontWeight: 700, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{usd(t.korpuPulu)}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #eef2f5", textAlign: "right" }}>
                        {odenilib ? <Pill text="Ödənilib" c="#0e8c86" b="#dcf1ef" /> : <Pill text="Ödənilməyib" c="#a15c00" b="#fbeed4" />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Onboarding */}
        <h2 style={{ margin: "34px 0 12px", fontSize: 13, letterSpacing: ".14em", textTransform: "uppercase", color: "#4a5b6b" }}>Onboarding — sənəd hazırlığı</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
          {[
            { basliq: "Firmalar", siyahi: onboarding.firmalar.map((f) => ({ ad: f.ad, status: f.status })) },
            { basliq: "Gömrük brokerləri", siyahi: onboarding.brokerlar.map((b) => ({ ad: b.ad, status: b.status })) },
          ].map((qrup) => {
            const natamam = qrup.siyahi.filter((x) => !x.status.hazir).length;
            return (
              <details key={qrup.basliq} style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "14px 18px" }}>
                <summary style={{ cursor: "pointer", fontSize: 15, fontWeight: 800, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <span>{qrup.basliq} <span style={{ color: "#4a5b6b", fontWeight: 600, fontSize: 13 }}>({qrup.siyahi.length})</span></span>
                  {natamam > 0 ? <Pill text={`${natamam} natamam`} c="#c23a2b" b="#fbe6e2" /> : <Pill text="hamısı hazır" c="#0e8c86" b="#dcf1ef" />}
                </summary>
                <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 8, maxHeight: 300, overflowY: "auto" }}>
                  {qrup.siyahi.map((x, i) => (
                    <li key={x.ad + i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: 13.5, borderBottom: "1px solid #f1f4f7", paddingBottom: 6 }}>
                      <span>{x.ad}</span>
                      {x.status.hazir ? (
                        <Pill text="Hazır" c="#0e8c86" b="#dcf1ef" />
                      ) : (
                        <span title={x.status.catismayan.join(", ")}>
                          <Pill text={`Natamam · ${x.status.catismayan.length}`} c="#c23a2b" b="#fbe6e2" />
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>

        <footer style={{ marginTop: 34, paddingTop: 16, borderTop: "1px solid #dbe3ea", fontSize: 12, color: "#4a5b6b" }}>
          liman · on-premise LAN · Faza 3 — qeydiyyat/onboarding + RBAC
        </footer>
      </div>
    </main>
  );
}
