// Admin — tarif redaktəsi. Bazadakı rate-ləri dəyişir; körpü mühərriki dərhal yeni tariflə işləyir.
import { getTarif } from "@/lib/tarif-db";
import { tarifYazAction } from "./actions";

export const dynamic = "force-dynamic";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

const SCALAR_SAHELER: { k: string; l: string }[] = [
  { k: "metrTarifi", l: "Metr tarifi ($/m)" },
  { k: "tirUzunluq", l: "Tır default uzunluq (m)" },
  { k: "qosquUzunluq", l: "Qoşqu default uzunluq (m)" },
  { k: "dartmaBaza", l: "Dartma-çıxarma bazası ($)" },
  { k: "idxalFaiz", l: "İdxal faizi (0.18 = 18%)" },
  { k: "aciqFaiz", l: "Açıq yük faizi (0.40 = 40%)" },
  { k: "vipBaza", l: "VIP baza ($)" },
  { k: "tehlukeliBaza", l: "Təhlükəli yük bazası ($)" },
  { k: "cenElave", l: "Çən texnika əlavəsi ($)" },
  { k: "gemi", l: "Gəmi / kiçik gəmi ($)" },
  { k: "yerM2", l: "Yer yükü ($/kv.m)" },
  { k: "yerLowbedXidmeti", l: "Yer yükü low bed xidməti ($)" },
  { k: "lowbedBos", l: "Boş low bed ($)" },
];
const TEXNIKA_ADLARI: Record<string, string> = {
  avtobus_traktor: "Avtobus / traktor (>5t)",
  mikroavtobus: "Mikroavtobus (≤5t)",
  minik: "Minik avtomobili",
  motosiklet: "Motosiklet və s.",
  heyvan_masini: "Heyvan maşını",
};

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "8px 10px", border: "1px solid #cfd9e2", borderRadius: 8,
  fontSize: 14, background: "#fff", color: NAVY, fontFamily: "ui-monospace, monospace",
};
const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: "#4a5b6b", marginBottom: 5, display: "block" };
const cardStyle: React.CSSProperties = { background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: "18px 20px" };
const th: React.CSSProperties = { textAlign: "left", fontSize: 11, letterSpacing: ".06em", textTransform: "uppercase", color: "#4a5b6b", fontWeight: 700, padding: "6px 8px" };
const td: React.CSSProperties = { padding: "6px 8px" };

export default async function TarifAdminPage() {
  const tarif = await getTarif();
  const tierlerSirali = [...tarif.lowbedTierler].sort((a, b) => a.maxTon - b.maxTon);

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "clamp(20px,4vw,44px)" }}>
        <header style={{ background: `linear-gradient(135deg, ${NAVY}, #10293f)`, color: "#eaf1f6", borderRadius: 16, padding: "clamp(22px,3.5vw,32px)", marginBottom: 24 }}>
          <p style={{ margin: 0, color: "#2fd0c6", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>ADMIN · Tarif</p>
          <h1 style={{ margin: "10px 0 0", fontSize: "clamp(22px,3.5vw,32px)", fontWeight: 800, letterSpacing: "-.02em" }}>Körpü rüsumu tarifi</h1>
          <p style={{ margin: "8px 0 0", color: "#b7cad8", maxWidth: "60ch" }}>
            Dəyərləri dəyiş və saxla — bütün yeni körpü hesablamaları dərhal yeni tariflə işləyəcək (kod dəyişmədən).
          </p>
        </header>

        <form action={tarifYazAction} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Skalyar rate-lər */}
          <div style={cardStyle}>
            <h2 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 800 }}>Ümumi rate-lər</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              {SCALAR_SAHELER.map((s) => (
                <div key={s.k}>
                  <label style={labelStyle}>{s.l}</label>
                  <input name={s.k} type="number" step="any" required defaultValue={String((tarif as unknown as Record<string, number>)[s.k])} style={inputStyle} />
                </div>
              ))}
            </div>
          </div>

          {/* Texnika tarifləri */}
          <div style={cardStyle}>
            <h2 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 800 }}>Texnika tarifləri</h2>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 420 }}>
                <thead><tr><th style={th}>Növ</th><th style={th}>Körpü ($)</th><th style={th}>Sürücü xidməti ($)</th></tr></thead>
                <tbody>
                  {Object.entries(tarif.texnika).map(([tip, v]) => (
                    <tr key={tip}>
                      <td style={{ ...td, fontSize: 13.5 }}>{TEXNIKA_ADLARI[tip] ?? tip}</td>
                      <td style={td}><input name={`tex_${tip}_korpu`} type="number" step="any" required defaultValue={String(v.korpu)} style={inputStyle} /></td>
                      <td style={td}><input name={`tex_${tip}_surucu`} type="number" step="any" required defaultValue={String(v.surucu)} style={inputStyle} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ margin: "10px 2px 0", fontSize: 12, color: "#4a5b6b" }}>Çən tipli + təhlükəli = (təhlükəli baza + 18%) + çən əlavəsi — avtomatik hesablanır.</p>
          </div>

          {/* Low bed pillələri */}
          <div style={cardStyle}>
            <h2 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 800 }}>Dolu low bed — tonaj pillələri</h2>
            <input type="hidden" name="tierCount" value={tierlerSirali.length} />
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 360 }}>
                <thead><tr><th style={th}>Maks. ton (≤)</th><th style={th}>Məbləğ ($)</th></tr></thead>
                <tbody>
                  {tierlerSirali.map((t, i) => (
                    <tr key={i}>
                      <td style={td}><input name={`tier_${i}_maxTon`} type="number" step="any" required defaultValue={String(t.maxTon)} style={inputStyle} /></td>
                      <td style={td}><input name={`tier_${i}_mebleg`} type="number" step="any" required defaultValue={String(t.mebleg)} style={inputStyle} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ margin: "10px 2px 0", fontSize: 12, color: "#4a5b6b" }}>Sonuncu pillə (ən böyük ton) = 201+ üçün. Boş low bed yuxarıda ayrıca.</p>
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button type="submit" style={{ padding: "11px 22px", background: TEAL, color: "#fff", border: "none", borderRadius: 9, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
              Tarifi saxla
            </button>
            <a href="/novbe" style={{ fontSize: 13, color: "#4a5b6b", textDecoration: "none" }}>← Növbəyə qayıt</a>
          </div>
        </form>
      </div>
    </main>
  );
}
