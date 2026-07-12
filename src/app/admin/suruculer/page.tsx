// Admin — sürücülər. Əlavə et, passport/ölkə/sığorta/təlim redaktə et, sil.
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-user";
import { surucuOnboardingStatus } from "@/lib/onboarding";
import { Wrap, AdminHeader, cardStyle, inputStyle, labelStyle, th, td, btnTeal, btnSil } from "@/components/admin-ui";
import { surucuYaratAction, surucuYenileAction, surucuSilAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function SuruculerPage() {
  const [suruculer, firmalar, cari] = await Promise.all([
    prisma.surucu.findMany({ orderBy: { ad: "asc" }, include: { firma: true } }),
    prisma.firma.findMany({ orderBy: { ad: "asc" }, select: { id: true, ad: true } }),
    getSessionUser(),
  ]);
  const chk = { transform: "scale(1.1)" };

  return (
    <Wrap>
      <AdminHeader eyebrow="Admin · Sürücülər" title="Sürücülər" user={cari} />

      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800 }}>Yeni sürücü</h2>
        <form action={surucuYaratAction} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, alignItems: "end" }}>
          <div><label style={labelStyle}>Ad, soyad</label><input name="ad" required placeholder="Ad Soyad" style={inputStyle} /></div>
          <div><label style={labelStyle}>Passport №</label><input name="sexsiyyet" placeholder="AZE1234567" style={inputStyle} /></div>
          <div><label style={labelStyle}>Ölkə</label><input name="olke" placeholder="Azərbaycan" style={inputStyle} /></div>
          <div><label style={labelStyle}>Telefon</label><input name="telefon" placeholder="+994…" style={inputStyle} /></div>
          <div><label style={labelStyle}>Firma</label><select name="firmaId" required style={inputStyle}>{firmalar.map((f) => <option key={f.id} value={f.id}>{f.ad}</option>)}</select></div>
          <div style={{ display: "flex", gap: 14, alignItems: "center", paddingBottom: 8 }}>
            <label style={{ display: "flex", gap: 6, fontSize: 13 }}><input type="checkbox" name="sosialSigorta" /> Sığorta</label>
            <label style={{ display: "flex", gap: 6, fontSize: 13 }}><input type="checkbox" name="tehlukesizlikTelimi" /> Təlim</label>
          </div>
          <button type="submit" style={{ ...btnTeal, gridColumn: "1 / -1", justifySelf: "start" }}>Yarat</button>
        </form>
      </div>

      <div style={cardStyle}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 860 }}>
            <thead><tr><th style={th}>Ad</th><th style={th}>Passport</th><th style={th}>Ölkə</th><th style={th}>Firma</th><th style={th}>Sığorta</th><th style={th}>Təlim</th><th style={th}>Status</th><th style={th}></th></tr></thead>
            <tbody>
              {suruculer.map((sx) => {
                const st = surucuOnboardingStatus(sx);
                return (
                  <tr key={sx.id}>
                    <td style={td}><form action={surucuYenileAction} id={`f-${sx.id}`}><input type="hidden" name="id" value={sx.id} /><input name="ad" defaultValue={sx.ad} style={{ ...inputStyle, padding: "5px 8px", minWidth: 130 }} /></form></td>
                    <td style={td}><input form={`f-${sx.id}`} name="sexsiyyet" defaultValue={sx.sexsiyyet ?? ""} placeholder="—" style={{ ...inputStyle, padding: "5px 8px", width: 110 }} /></td>
                    <td style={td}><input form={`f-${sx.id}`} name="olke" defaultValue={sx.olke ?? ""} placeholder="—" style={{ ...inputStyle, padding: "5px 8px", width: 100 }} /></td>
                    <td style={{ ...td, color: "#4a5b6b" }}>{sx.firma.ad}</td>
                    <td style={td}><input form={`f-${sx.id}`} type="checkbox" name="sosialSigorta" defaultChecked={sx.sosialSigorta} style={chk} /></td>
                    <td style={td}><input form={`f-${sx.id}`} type="checkbox" name="tehlukesizlikTelimi" defaultChecked={sx.tehlukesizlikTelimi} style={chk} /></td>
                    <td style={td}>{st.hazir ? <span style={{ color: "#0e8c86", fontWeight: 700, fontSize: 12 }}>Hazır</span> : <span style={{ color: "#c23a2b", fontSize: 12 }} title={st.catismayan.join(", ")}>Natamam · {st.catismayan.length}</span>}</td>
                    <td style={{ ...td, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button form={`f-${sx.id}`} type="submit" style={{ ...btnTeal, padding: "5px 10px", marginRight: 6 }}>Saxla</button>
                      <form action={surucuSilAction} style={{ display: "inline" }}><input type="hidden" name="id" value={sx.id} /><button type="submit" style={btnSil}>Sil</button></form>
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
