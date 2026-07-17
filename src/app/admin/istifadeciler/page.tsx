// Admin — panel istifadəçiləri (Supabase Auth). Yeni işçi + rol yarat, rol/parol dəyiş, sil.
import { panelUserleri } from "@/lib/auth-admin";
import { getSessionUser } from "@/lib/auth-user";
import { ROLLAR, ROL_AD } from "@/lib/domain";
import { Wrap, AdminHeader, cardStyle, inputStyle, labelStyle, th, td, btnTeal, btnSil } from "@/components/admin-ui";
import { userYaratAction, userRolAction, userParolAction, userSilAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function IstifadecilerPage() {
  const [userler, cari] = await Promise.all([panelUserleri(), getSessionUser()]);

  return (
    <Wrap>
      <AdminHeader eyebrow="Admin · İstifadəçilər" title="Panel istifadəçiləri" alt="İşçilər özləri qeydiyyatdan keçmir — admin buradan yaradır." user={cari} />

      {/* Yeni istifadəçi */}
      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800 }}>Yeni istifadəçi</h2>
        <form action={userYaratAction} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1.5fr auto", gap: 10, alignItems: "end" }}>
          <div><label style={labelStyle}>Email</label><input name="email" type="email" required placeholder="ad@liman.az" style={inputStyle} /></div>
          <div>
            <label style={labelStyle}>Rol</label>
            <select name="rol" style={inputStyle} defaultValue="OPERATOR">{ROLLAR.map((r) => <option key={r} value={r}>{ROL_AD[r]}</option>)}</select>
          </div>
          <div><label style={labelStyle}>Parol (min 6)</label><input name="parol" type="text" required minLength={6} placeholder="parol" style={inputStyle} /></div>
          <button type="submit" style={btnTeal}>Yarat</button>
        </form>
      </div>

      {/* Siyahı */}
      <div style={cardStyle}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
            <thead><tr><th style={th}>Email</th><th style={th}>Rol</th><th style={th}>Parol sıfırla</th><th style={th}></th></tr></thead>
            <tbody>
              {userler.map((u) => (
                <tr key={u.id}>
                  <td style={td}>{u.email}{u.id === cari?.id && <span style={{ color: "#0e8c86", fontSize: 11, marginLeft: 6 }}>(siz)</span>}</td>
                  {u.id === cari?.id ? (
                    // Öz hesabın — rol/parol dəyişmək sessiyanı ləğv edər, ona görə burada göstərilmir.
                    <td style={{ ...td, color: "#4a5b6b", fontStyle: "italic" }} colSpan={3}>Öz hesabınızı buradan dəyişə bilməzsiniz (təhlükəsizlik).</td>
                  ) : (
                    <>
                      <td style={td}>
                        <form action={userRolAction} style={{ display: "flex", gap: 6 }}>
                          <input type="hidden" name="id" value={u.id} />
                          <select name="rol" defaultValue={u.rol} style={{ ...inputStyle, width: "auto", padding: "5px 8px" }}>{ROLLAR.map((r) => <option key={r} value={r}>{ROL_AD[r]}</option>)}</select>
                          <button type="submit" style={{ ...btnTeal, padding: "5px 10px" }}>Saxla</button>
                        </form>
                      </td>
                      <td style={td}>
                        <form action={userParolAction} style={{ display: "flex", gap: 6 }}>
                          <input type="hidden" name="id" value={u.id} />
                          <input name="parol" type="text" placeholder="yeni parol" style={{ ...inputStyle, width: 120, padding: "5px 8px" }} />
                          <button type="submit" style={{ ...btnTeal, padding: "5px 10px", background: "#56687a" }}>Dəyiş</button>
                        </form>
                      </td>
                      <td style={{ ...td, textAlign: "right" }}>
                        <form action={userSilAction}><input type="hidden" name="id" value={u.id} /><button type="submit" style={btnSil}>Sil</button></form>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Wrap>
  );
}
