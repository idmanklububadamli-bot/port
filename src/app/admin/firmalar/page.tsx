// Admin — nəqliyyat firmaları. Əlavə et, sənəd/balans redaktə et, sil.
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-user";
import { firmaOnboardingStatus } from "@/lib/onboarding";
import { Wrap, AdminHeader, cardStyle, inputStyle, labelStyle, th, td, btnTeal, btnSil } from "@/components/admin-ui";
import { firmaYaratAction, firmaYenileAction, firmaSilAction } from "./actions";

export const dynamic = "force-dynamic";

function pul(n: number) {
  const [t, k] = Math.abs(n).toFixed(2).split(".");
  return `${n < 0 ? "-" : ""}${t.replace(/\B(?=(\d{3})+(?!\d))/g, " ")},${k}`;
}

export default async function FirmalarPage() {
  const [firmalar, cari] = await Promise.all([
    prisma.firma.findMany({ orderBy: { ad: "asc" } }),
    getSessionUser(),
  ]);

  return (
    <Wrap>
      <AdminHeader eyebrow="Admin · Firmalar" title="Nəqliyyat firmaları" user={cari} />

      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800 }}>Yeni firma</h2>
        <form action={firmaYaratAction} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr) auto", gap: 10, alignItems: "end" }}>
          <div><label style={labelStyle}>Ad</label><input name="ad" required placeholder="MMC adı" style={inputStyle} /></div>
          <div><label style={labelStyle}>VÖEN (10 rəqəm)</label><input name="voen" required placeholder="1400000000" style={inputStyle} /></div>
          <div><label style={labelStyle}>Əlaqə şəxsi</label><input name="elaqe" required placeholder="Ad Soyad" style={inputStyle} /></div>
          <div><label style={labelStyle}>Telefon</label><input name="telefon" required placeholder="+994…" style={inputStyle} /></div>
          <div><label style={labelStyle}>Lisenziya №</label><input name="lisenziya" placeholder="L-…" style={inputStyle} /></div>
          <div><label style={labelStyle}>Ticarət palatası №</label><input name="ticaretPalatasi" placeholder="TP-…" style={inputStyle} /></div>
          <button type="submit" style={{ ...btnTeal, gridColumn: "span 1", height: 38 }}>Yarat</button>
        </form>
      </div>

      <div style={cardStyle}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 820 }}>
            <thead><tr><th style={th}>Ad</th><th style={th}>VÖEN</th><th style={th}>Lisenziya</th><th style={th}>Tic. palatası</th><th style={th}>Balans ($)</th><th style={th}>Status</th><th style={th}></th></tr></thead>
            <tbody>
              {firmalar.map((f) => {
                const st = firmaOnboardingStatus(f);
                return (
                  <tr key={f.id}>
                    <td style={td}><form action={firmaYenileAction} id={`f-${f.id}`}><input type="hidden" name="id" value={f.id} /><input name="ad" defaultValue={f.ad} style={{ ...inputStyle, padding: "5px 8px", minWidth: 140 }} /></form></td>
                    <td style={{ ...td, fontFamily: "ui-monospace, monospace", color: "#4a5b6b" }}>{f.voen}</td>
                    <td style={td}><input form={`f-${f.id}`} name="lisenziya" defaultValue={f.lisenziya ?? ""} placeholder="—" style={{ ...inputStyle, padding: "5px 8px", width: 90 }} /></td>
                    <td style={td}><input form={`f-${f.id}`} name="ticaretPalatasi" defaultValue={f.ticaretPalatasi ?? ""} placeholder="—" style={{ ...inputStyle, padding: "5px 8px", width: 90 }} /></td>
                    <td style={td}><input form={`f-${f.id}`} name="balans" type="number" step="any" defaultValue={f.balans} style={{ ...inputStyle, padding: "5px 8px", width: 90, fontFamily: "ui-monospace, monospace", color: f.balans < 0 ? "#c23a2b" : "#0e8c86" }} /></td>
                    <td style={td}>{st.hazir ? <span style={{ color: "#0e8c86", fontWeight: 700, fontSize: 12 }}>Hazır</span> : <span style={{ color: "#c23a2b", fontSize: 12 }} title={st.catismayan.join(", ")}>Natamam · {st.catismayan.length}</span>}</td>
                    <td style={{ ...td, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button form={`f-${f.id}`} type="submit" style={{ ...btnTeal, padding: "5px 10px", marginRight: 6 }}>Saxla</button>
                      <form action={firmaSilAction} style={{ display: "inline" }}><input type="hidden" name="id" value={f.id} /><button type="submit" style={btnSil}>Sil</button></form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Wrap>
  );
}
