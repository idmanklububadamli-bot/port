// Admin — gömrük brokerləri. Əlavə et, təsdiqlə/redaktə et, sil.
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-user";
import { brokerOnboardingStatus } from "@/lib/onboarding";
import { Wrap, AdminHeader, cardStyle, inputStyle, labelStyle, th, td, btnTeal, btnSil } from "@/components/admin-ui";
import { brokerYaratAction, brokerYenileAction, brokerSilAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function BrokerlerPage() {
  const [brokerler, cari] = await Promise.all([
    prisma.broker.findMany({ orderBy: { ad: "asc" } }),
    getSessionUser(),
  ]);

  return (
    <Wrap>
      <AdminHeader eyebrow="Admin · Brokerlər" title="Gömrük brokerləri" user={cari} />

      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800 }}>Yeni broker</h2>
        <form action={brokerYaratAction} style={{ display: "grid", gridTemplateColumns: "2fr 1.4fr 1.4fr auto auto", gap: 10, alignItems: "end" }}>
          <div><label style={labelStyle}>Ad</label><input name="ad" required placeholder="Gömrük Broker D" style={inputStyle} /></div>
          <div><label style={labelStyle}>Vəsiqə №</label><input name="vesiqe" placeholder="BR-2026-020" style={inputStyle} /></div>
          <div><label style={labelStyle}>Telefon</label><input name="telefon" placeholder="+994…" style={inputStyle} /></div>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, paddingBottom: 8 }}><input type="checkbox" name="tesdiqlenib" /> Təsdiqlənib</label>
          <button type="submit" style={btnTeal}>Yarat</button>
        </form>
      </div>

      <div style={cardStyle}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
            <thead><tr><th style={th}>Ad</th><th style={th}>Vəsiqə</th><th style={th}>Telefon</th><th style={th}>Təsdiq</th><th style={th}>Status</th><th style={th}></th></tr></thead>
            <tbody>
              {brokerler.map((b) => {
                const st = brokerOnboardingStatus(b);
                return (
                  <tr key={b.id}>
                    <td style={td}><form action={brokerYenileAction} id={`f-${b.id}`}><input type="hidden" name="id" value={b.id} /><input name="ad" defaultValue={b.ad} style={{ ...inputStyle, padding: "5px 8px" }} /></form></td>
                    <td style={td}><input form={`f-${b.id}`} name="vesiqe" defaultValue={b.vesiqe ?? ""} style={{ ...inputStyle, padding: "5px 8px", width: 120 }} /></td>
                    <td style={td}><input form={`f-${b.id}`} name="telefon" defaultValue={b.telefon ?? ""} style={{ ...inputStyle, padding: "5px 8px", width: 130 }} /></td>
                    <td style={td}><input form={`f-${b.id}`} type="checkbox" name="tesdiqlenib" defaultChecked={b.tesdiqlenib} /></td>
                    <td style={td}>{st.hazir ? <span style={{ color: "#0e8c86", fontWeight: 700, fontSize: 12 }}>Hazır</span> : <span style={{ color: "#c23a2b", fontSize: 12 }} title={st.catismayan.join(", ")}>Natamam · {st.catismayan.length}</span>}</td>
                    <td style={{ ...td, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button form={`f-${b.id}`} type="submit" style={{ ...btnTeal, padding: "5px 10px", marginRight: 6 }}>Saxla</button>
                      <form action={brokerSilAction} style={{ display: "inline" }}><input type="hidden" name="id" value={b.id} /><button type="submit" style={btnSil}>Sil</button></form>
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
