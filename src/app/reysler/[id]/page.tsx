// Reys manifesti — rəsmi yük siyahısı (çap/PDF) + tır təyinatı.
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { reysManifest, yuklemeNovbesi } from "@/lib/queries";
import { getSessionUser } from "@/lib/auth-user";
import { GEMI_MAX_CEKI, GEMI_MAX_UZUNLUQ } from "@/lib/domain";
import { CapButton } from "@/components/CapButton";
import { GelenReysView } from "@/components/GelenReysView";
import { gemiyeYukle, odenisEt, borcaYaz, teyinCixar } from "./actions";

export const dynamic = "force-dynamic";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

function usd(n: number) {
  const [t, k] = n.toFixed(2).split(".");
  return `${t.replace(/\B(?=(\d{3})+(?!\d))/g, " ")},${k} $`;
}
function tarix(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
const TESNIFAT: Record<string, { c: string; b: string; l: string }> = {
  VIP: { c: "#b7791f", b: "#fdf3dc", l: "VIP" },
  TECILI: { c: "#c23a2b", b: "#fbe6e2", l: "Təcili" },
  NORMAL: { c: "#56687a", b: "#e7edf2", l: "Normal" },
};
const TEXNIKA_AD: Record<string, string> = {
  avtobus_traktor: "Avtobus/traktor", mikroavtobus: "Mikroavtobus", minik: "Minik",
  motosiklet: "Motosiklet", heyvan_masini: "Heyvan maşını", cen_tehlukeli: "Çən (təhlükəli)",
};
function novAd(t: { korpuNovu: string; texnikaNovu: string | null; qosqu: boolean }) {
  if (t.korpuNovu === "texnika") return TEXNIKA_AD[t.texnikaNovu ?? ""] ?? "Texnika";
  return ({ tir: t.qosqu ? "Qoşqu" : "Tır", lowbed: "Low bed", yer_yuku: "Yer yükü", tehlukeli: "Təhlükəli", gemi: "Gəmi" } as Record<string, string>)[t.korpuNovu] ?? t.korpuNovu;
}

const th: React.CSSProperties = { textAlign: "left", fontSize: 10.5, letterSpacing: ".04em", textTransform: "uppercase", color: "#4a5b6b", fontWeight: 700, padding: "8px 8px", borderBottom: "2px solid #cfd9e2", whiteSpace: "nowrap" };
const td: React.CSSProperties = { padding: "7px 8px", borderBottom: "1px solid #eef2f5", fontSize: 12.5, verticalAlign: "top" };

export default async function ManifestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reys = await reysManifest(id);
  if (!reys) notFound();
  const user = await getSessionUser();

  // GƏLƏN gəmi → buraxılış görünüşü (məlumat kassadan)
  if (reys.istiqamet === "GELEN") {
    const [firmalar, brokerlar] = await Promise.all([
      prisma.firma.findMany({ orderBy: { ad: "asc" }, select: { id: true, ad: true } }),
      prisma.broker.findMany({ where: { tesdiqlenib: true }, orderBy: { ad: "asc" }, select: { id: true, ad: true } }),
    ]);
    return <GelenReysView reys={reys} firmalar={firmalar} brokerlar={brokerlar} user={user} />;
  }

  // GEDƏN gəmi → yükləmə/manifest görünüşü (aşağıda)
  const novbe = await yuklemeNovbesi();

  const tirlar = reys.tirlar;
  const tehlukeli = (t: (typeof tirlar)[number]) => t.korpuNovu === "tehlukeli" || t.texnikaNovu === "cen_tehlukeli";
  const tehlukeliSay = tirlar.filter(tehlukeli).length;
  const korpuCem = tirlar.reduce((s, t) => s + t.korpuPulu, 0);
  const cemUzunluq = tirlar.reduce((s, t) => s + (t.uzunluq ?? 0), 0);
  const cemCeki = tirlar.reduce((s, t) => s + (t.ceki ?? 0), 0);
  const uzAsib = cemUzunluq > GEMI_MAX_UZUNLUQ;
  const cekiAsib = cemCeki > GEMI_MAX_CEKI;

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <style>{`@media print { .no-print { display: none !important; } body { background: #fff; } main { background: #fff !important; } .sheet { box-shadow: none !important; border: none !important; } }`}</style>

      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "clamp(16px,3vw,32px)" }}>
        {/* Nav / çap (çapda gizli) */}
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, fontSize: 13, color: "#4a5b6b" }}>
          <a href="/reysler" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>← Reyslər</a>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span>{user?.email}</span>
            <CapButton />
          </div>
        </div>

        {/* Manifest vərəqi */}
        <div className="sheet" style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "clamp(18px,3vw,30px)", boxShadow: "0 8px 24px rgba(11,31,51,.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: `3px solid ${NAVY}`, paddingBottom: 14, marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
            <div>
              <p style={{ margin: 0, fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase", color: TEAL, fontWeight: 700 }}>ASCO Xəzər bərə limanı</p>
              <h1 style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 800, letterSpacing: "-.02em" }}>Yük manifesti</h1>
              <p style={{ margin: "6px 0 0", fontSize: 14, color: "#4a5b6b" }}>Gəmi: <b style={{ color: NAVY }}>{reys.gemi}</b> · {reys.marsrut}</p>
            </div>
            <div style={{ textAlign: "right", fontSize: 13, color: "#4a5b6b" }}>
              <div>Çıxış: <b style={{ color: NAVY }}>{tarix(reys.cixisTarixi)}</b></div>
              <div style={{ marginTop: 3 }}>Status: <b style={{ color: NAVY }}>{reys.status}</b></div>
              <div style={{ marginTop: 3 }}>Yükləmə: <b style={{ color: NAVY }}>{tirlar.length} / {reys.tutum}</b></div>
            </div>
          </div>

          {/* Gəmi tutumu — təhlükəsizlik limiti */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "0 0 14px" }}>
            <div style={{ flex: "1 1 200px", background: uzAsib ? "#fbe6e2" : "#f4f6f8", border: `1px solid ${uzAsib ? "#f0c8c2" : "#dbe3ea"}`, borderRadius: 10, padding: "10px 14px" }}>
              <div style={{ fontSize: 11.5, color: "#4a5b6b", textTransform: "uppercase", letterSpacing: ".06em" }}>Cəmi uzunluq</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: uzAsib ? "#c23a2b" : NAVY, fontVariantNumeric: "tabular-nums" }}>{cemUzunluq.toLocaleString("az-AZ")} / {GEMI_MAX_UZUNLUQ} m</div>
            </div>
            <div style={{ flex: "1 1 200px", background: cekiAsib ? "#fbe6e2" : "#f4f6f8", border: `1px solid ${cekiAsib ? "#f0c8c2" : "#dbe3ea"}`, borderRadius: 10, padding: "10px 14px" }}>
              <div style={{ fontSize: 11.5, color: "#4a5b6b", textTransform: "uppercase", letterSpacing: ".06em" }}>Cəmi çəki</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: cekiAsib ? "#c23a2b" : NAVY, fontVariantNumeric: "tabular-nums" }}>{cemCeki.toLocaleString("az-AZ")} / {GEMI_MAX_CEKI.toLocaleString("az-AZ")} t</div>
            </div>
          </div>
          {(uzAsib || cekiAsib) && (
            <div style={{ background: "#c23a2b", color: "#fff", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontWeight: 700, fontSize: 13.5 }}>
              ⚠️ LİMİT AŞILIB — gəmi təhlükə altındadır (bata bilər)! Artıq tır çıxarılmalıdır.
            </div>
          )}

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
              <thead>
                <tr>
                  <th style={th}>№</th><th style={th}>Nişan (dartıcı / qoşqu)</th><th style={th}>Sürücü</th>
                  <th style={th}>Yük</th><th style={th}>Mənşə → Təyinat</th><th style={th}>Sənəd</th>
                  <th style={th}>Növ</th><th style={{ ...th, textAlign: "right" }}>Körpü</th><th style={th}>Ödəniş</th>
                  <th style={{ ...th }} className="no-print"></th>
                </tr>
              </thead>
              <tbody>
                {tirlar.length === 0 && (
                  <tr><td style={{ ...td, textAlign: "center", color: "#4a5b6b", padding: 24 }} colSpan={10}>Bu reysə hələ tır təyin olunmayıb.</td></tr>
                )}
                {tirlar.map((t, i) => {
                  const korpu = t.odenisler.find((o) => o.novu === "KORPU");
                  const odenilib = korpu?.status === "ODENILIB";
                  return (
                    <tr key={t.id}>
                      <td style={td}>{i + 1}</td>
                      <td style={{ ...td, fontFamily: "ui-monospace, monospace" }}>{t.nisan}{t.qosquNisan ? <><br /><span style={{ color: "#4a5b6b" }}>{t.qosquNisan}</span></> : ""}</td>
                      <td style={td}>{t.surucu ? <>{t.surucu.ad}<br /><span style={{ color: "#4a5b6b", fontSize: 11 }}>{t.surucu.sexsiyyet ?? "—"} · {t.surucu.olke ?? "—"}</span></> : "—"}</td>
                      <td style={td}>{t.yuk}{tehlukeli(t) && <span style={{ color: "#c23a2b", fontWeight: 700 }}> ⚠</span>}</td>
                      <td style={td}>{(t.menseOlke ?? "—")} → {(t.teyinatOlke ?? "—")}</td>
                      <td style={td}>{t.senedFormasi ?? "—"}</td>
                      <td style={td}>{novAd(t)}</td>
                      <td style={{ ...td, textAlign: "right", fontFamily: "ui-monospace, monospace", whiteSpace: "nowrap" }}>{usd(t.korpuPulu)}</td>
                      <td style={td}><span style={{ color: odenilib ? "#0e8c86" : "#a15c00", fontWeight: 700, fontSize: 11 }}>{odenilib ? "Ödənilib" : "Ödənilməyib"}</span></td>
                      <td style={td} className="no-print">
                        <form action={teyinCixar}><input type="hidden" name="tirId" value={t.id} /><input type="hidden" name="reysId" value={reys.id} />
                          <button type="submit" style={{ background: "#fff", color: "#c23a2b", border: "1px solid #f0c8c2", borderRadius: 7, padding: "4px 8px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>Çıxar</button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: `2px solid ${NAVY}` }}>
                  <td style={{ ...td, fontWeight: 800, borderBottom: "none" }} colSpan={7}>YEKUN: {tirlar.length} vahid · təhlükəli: {tehlukeliSay}</td>
                  <td style={{ ...td, textAlign: "right", fontWeight: 800, fontFamily: "ui-monospace, monospace", borderBottom: "none", color: TEAL }}>{usd(korpuCem)}</td>
                  <td style={{ ...td, borderBottom: "none" }} colSpan={2}></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 40, gap: 40 }}>
            <div style={{ flex: 1, borderTop: "1px solid #cfd9e2", paddingTop: 6, fontSize: 12, color: "#4a5b6b" }}>Liman operatoru (imza)</div>
            <div style={{ flex: 1, borderTop: "1px solid #cfd9e2", paddingTop: 6, fontSize: 12, color: "#4a5b6b" }}>Gəmi kapitanı (imza)</div>
          </div>
        </div>

        {/* Yükləmə növbəsi (çapda gizli) */}
        <div className="no-print" style={{ background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "18px 20px", marginTop: 18 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 800 }}>Yükləmə növbəsi</h2>
          <p style={{ margin: "0 0 14px", fontSize: 12.5, color: "#4a5b6b" }}>
            Sıra: VIP → Təcili → Normal (ilk gələn ilk yüklənir). Tır yalnız ödənişi tamam olduqda və ya brokeri olduqda gəmiyə yüklənir.
          </p>
          {novbe.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: "#4a5b6b" }}>Gözləyən (yüklənəcək) tır yoxdur.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
                <thead><tr><th style={th}>Sıra</th><th style={th}>Nişan / firma</th><th style={th}>Təsnifat</th><th style={th}>Yük</th><th style={th}>Ödəniş</th><th style={{ ...th, textAlign: "right" }}>Əməliyyat</th></tr></thead>
                <tbody>
                  {novbe.map((t, i) => {
                    const tr = TESNIFAT[t.tesnifat] ?? TESNIFAT.NORMAL;
                    const oreng = t.yukleme.odenilib ? { c: "#0e8c86", b: "#dcf1ef" } : (t.yukleme.borc || t.yukleme.brokerVar) ? { c: "#0b6f9c", b: "#dceaf2" } : { c: "#c23a2b", b: "#fbe6e2" };
                    return (
                      <tr key={t.id}>
                        <td style={{ ...td, fontWeight: 700, color: "#4a5b6b" }}>{i + 1}</td>
                        <td style={td}><span style={{ fontFamily: "ui-monospace, monospace" }}>{t.nisan}</span><br /><span style={{ color: "#4a5b6b", fontSize: 11.5 }}>{t.firma.ad}</span></td>
                        <td style={td}><span style={{ color: tr.c, background: tr.b, fontWeight: 700, fontSize: 11, padding: "3px 8px", borderRadius: 999 }}>{tr.l}</span></td>
                        <td style={{ ...td, maxWidth: 200 }}>{t.yuk}</td>
                        <td style={td}><span style={{ color: oreng.c, background: oreng.b, fontWeight: 700, fontSize: 11, padding: "3px 8px", borderRadius: 999 }}>{t.yukleme.etiket}</span></td>
                        <td style={{ ...td, textAlign: "right", whiteSpace: "nowrap" }}>
                          {t.yukleme.eligible ? (
                            <form action={gemiyeYukle} style={{ display: "inline" }}>
                              <input type="hidden" name="tirId" value={t.id} /><input type="hidden" name="reysId" value={reys.id} />
                              <button type="submit" style={{ background: TEAL, color: "#fff", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>Gəmiyə yüklə</button>
                            </form>
                          ) : (
                            <div style={{ display: "inline-flex", gap: 6 }}>
                              <form action={odenisEt} style={{ display: "inline" }}>
                                <input type="hidden" name="tirId" value={t.id} /><input type="hidden" name="reysId" value={reys.id} />
                                <button type="submit" style={{ background: "#0e8c86", color: "#fff", border: "none", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Ödənildi</button>
                              </form>
                              <form action={borcaYaz} style={{ display: "inline" }}>
                                <input type="hidden" name="tirId" value={t.id} /><input type="hidden" name="reysId" value={reys.id} />
                                <button type="submit" style={{ background: "#fff", color: "#0b6f9c", border: "1px solid #bcd7e6", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Broker borcu</button>
                              </form>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
