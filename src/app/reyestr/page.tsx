// Reyestr — bütün qeydiyyatlı tırlar (axtarış + kateqoriya filtri + səhifələmə).
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-user";

export const dynamic = "force-dynamic";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";
const PER = 50;

const KATEQORIYALAR = [
  { v: "", l: "Hamısı" },
  { v: "QAZAXISTAN_TIR", l: "Qazaxıstan tır" },
  { v: "QAZAXISTAN_QOSQU", l: "Qazaxıstan qoşqu" },
  { v: "TURKMEN_TIR", l: "Türkmən tır" },
  { v: "TURKMEN_QOSQU", l: "Türkmən qoşqu" },
  { v: "SURETLI", l: "Sürətli keçid" },
  { v: "TEHLUKELI", l: "Təhlükəli yük" },
  { v: "AVTOVOZ_KAZ", l: "Avtovoz (Qazax.)" },
  { v: "AVTOVOZ_TKM", l: "Avtovoz (Türkm.)" },
  { v: "YER_YUKU", l: "Yer yükü" },
  { v: "TRANZIT", l: "Tranzit" },
];

const th: React.CSSProperties = { textAlign: "left", fontSize: 10.5, letterSpacing: ".04em", textTransform: "uppercase", color: "#4a5b6b", fontWeight: 700, padding: "8px 8px", borderBottom: "2px solid #cfd9e2", whiteSpace: "nowrap", background: "#f7f9fb" };
const td: React.CSSProperties = { padding: "7px 8px", borderBottom: "1px solid #eef2f5", fontSize: 12.5, verticalAlign: "top" };

export default async function ReyestrPage({ searchParams }: { searchParams: Promise<{ q?: string; kat?: string; sehife?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const kat = sp.kat ?? "";
  const sehife = Math.max(1, Number(sp.sehife) || 1);
  const user = await getSessionUser();

  const where = {
    ...(q
      ? {
          OR: [
            { nisan: { contains: q, mode: "insensitive" as const } },
            { qosquNisan: { contains: q, mode: "insensitive" as const } },
            { surucuAd: { contains: q, mode: "insensitive" as const } },
            { girisNo: { contains: q, mode: "insensitive" as const } },
            { passport: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(kat ? { kateqoriya: kat } : {}),
  };

  const [cem, tirlar] = await Promise.all([
    prisma.tir.count({ where }),
    prisma.tir.findMany({ where, include: { firma: true, broker: true }, orderBy: [{ girisNo: "asc" }, { id: "asc" }], skip: (sehife - 1) * PER, take: PER }),
  ]);
  const sehifeSayi = Math.max(1, Math.ceil(cem / PER));
  const link = (s: number) => `/reyestr?${new URLSearchParams({ ...(q ? { q } : {}), ...(kat ? { kat } : {}), sehife: String(s) })}`;

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "clamp(16px,3vw,36px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, fontSize: 13, color: "#4a5b6b" }}>
          <a href="/novbe" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>← Növbə</a>
          <span>{user?.email} · {user?.rol}</span>
        </div>

        <header style={{ background: `linear-gradient(135deg, ${NAVY}, #10293f)`, color: "#eaf1f6", borderRadius: 16, padding: "clamp(20px,3vw,30px)", marginBottom: 20 }}>
          <p style={{ margin: 0, color: "#2fd0c6", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>ASCO · Reyestr</p>
          <h1 style={{ margin: "8px 0 0", fontSize: "clamp(22px,3.5vw,32px)", fontWeight: 800, letterSpacing: "-.02em" }}>Qeydiyyat reyestri</h1>
          <p style={{ margin: "8px 0 0", color: "#b7cad8" }}>Cəmi <b style={{ color: "#fff" }}>{cem.toLocaleString("az-AZ")}</b> qeyd{q || kat ? " (filtrlə)" : ""}.</p>
        </header>

        {/* Axtarış / filtr */}
        <form method="get" style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
          <input name="q" defaultValue={q} placeholder="Nişan, sürücü, giriş№, passport…" style={{ flex: "1 1 280px", padding: "9px 12px", border: "1px solid #cfd9e2", borderRadius: 9, fontSize: 14, color: NAVY }} />
          <select name="kat" defaultValue={kat} style={{ padding: "9px 12px", border: "1px solid #cfd9e2", borderRadius: 9, fontSize: 14, color: NAVY, background: "#fff" }}>
            {KATEQORIYALAR.map((k) => <option key={k.v} value={k.v}>{k.l}</option>)}
          </select>
          <button type="submit" style={{ background: TEAL, color: "#fff", border: "none", borderRadius: 9, padding: "9px 18px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Axtar</button>
          {(q || kat) && <a href="/reyestr" style={{ alignSelf: "center", fontSize: 13, color: "#4a5b6b", textDecoration: "none" }}>Təmizlə</a>}
        </form>

        <div style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1050 }}>
              <thead><tr>
                <th style={th}>Giriş №</th><th style={th}>Sürücü</th><th style={th}>Nişan (dartıcı/qoşqu)</th>
                <th style={th}>Mənşə → Təyinat</th><th style={th}>Yük</th><th style={th}>Uz.</th>
                <th style={th}>Firma</th><th style={th}>Broker</th><th style={th}>Mərhələ</th><th style={{ ...th, textAlign: "right" }}>Məbləğ</th>
              </tr></thead>
              <tbody>
                {tirlar.length === 0 && <tr><td style={{ ...td, textAlign: "center", padding: 24, color: "#4a5b6b" }} colSpan={10}>Nəticə yoxdur.</td></tr>}
                {tirlar.map((t) => (
                  <tr key={t.id}>
                    <td style={{ ...td, fontFamily: "ui-monospace, monospace" }}>{t.girisNo ?? "—"}</td>
                    <td style={td}>{t.surucuAd ?? "—"}{t.passport ? <><br /><span style={{ color: "#4a5b6b", fontSize: 11 }}>{t.passport} · {t.vetendaslik ?? ""}</span></> : ""}</td>
                    <td style={{ ...td, fontFamily: "ui-monospace, monospace", fontSize: 12 }}>{t.nisan}{t.qosquNisan ? <><br /><span style={{ color: "#4a5b6b" }}>{t.qosquNisan}</span></> : ""}</td>
                    <td style={td}>{(t.menseOlke ?? "—")} → {(t.teyinatOlke ?? "—")}</td>
                    <td style={td}>{t.yuk}</td>
                    <td style={td}>{t.uzunluq ?? "—"}</td>
                    <td style={{ ...td, color: "#4a5b6b" }}>{t.firma.ad}</td>
                    <td style={{ ...td, color: "#4a5b6b" }}>{t.broker?.ad ?? "—"}</td>
                    <td style={td}><span style={{ fontSize: 11, fontWeight: 700, color: t.merhele === "NOVBEDE" ? "#a15c00" : "#4a5b6b" }}>{t.merhele}</span></td>
                    <td style={{ ...td, textAlign: "right", fontFamily: "ui-monospace, monospace" }}>{t.mebleg ? t.mebleg.toLocaleString("az-AZ") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Səhifələmə */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 14, marginTop: 18, fontSize: 14 }}>
          {sehife > 1 ? <a href={link(sehife - 1)} style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>← Əvvəlki</a> : <span style={{ color: "#c0cad3" }}>← Əvvəlki</span>}
          <span style={{ color: "#4a5b6b" }}>Səhifə {sehife} / {sehifeSayi}</span>
          {sehife < sehifeSayi ? <a href={link(sehife + 1)} style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>Növbəti →</a> : <span style={{ color: "#c0cad3" }}>Növbəti →</span>}
        </div>
      </div>
    </main>
  );
}
