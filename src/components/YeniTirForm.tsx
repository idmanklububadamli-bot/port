"use client";

import { useMemo, useState } from "react";
import { tirinKorpuPulu, type KorpuSahaleri } from "@/lib/korpu-adapter";
import { yukTesnifati } from "@/lib/domain";
import type { TarifConfig } from "@/lib/tarif";
import { yeniTirElaveEt } from "@/app/novbe/actions";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

const KORPU_NOVLERI = [
  { v: "tir", l: "Tır / qoşqu" },
  { v: "texnika", l: "Texnika" },
  { v: "lowbed", l: "Low bed / açıq yük" },
  { v: "yer_yuku", l: "Yer yükü" },
  { v: "tehlukeli", l: "Təhlükəli yük" },
  { v: "gemi", l: "Gəmi / kiçik gəmi" },
];
const TEXNIKA_NOVLERI = [
  { v: "avtobus_traktor", l: "Avtobus / traktor (>5t)" },
  { v: "mikroavtobus", l: "Mikroavtobus (≤5t)" },
  { v: "minik", l: "Minik avtomobili" },
  { v: "motosiklet", l: "Motosiklet və s." },
  { v: "heyvan_masini", l: "Heyvan maşını" },
  { v: "cen_tehlukeli", l: "Çən tipli + təhlükəli" },
];
const SENED_FORMALARI = ["TIR Carnet", "CMR", "T1", "İnvoys", "Digər"];
const ODENIS_FORMALARI = ["Nağd", "Bank köçürməsi", "Kart", "Balansdan"];

type Firma = { id: string; ad: string };
type Broker = { id: string; ad: string };

// Determinik format (locale-dan asılı deyil) — server və client eyni nəticə verir,
// hydration uyğunsuzluğunun qarşısını alır. Onluq ayırıcı vergül, minlik ayırıcı boşluq.
function usd(n: number) {
  const [tam, kesr] = n.toFixed(2).split(".");
  return `${tam.replace(/\B(?=(\d{3})+(?!\d))/g, " ")},${kesr} $`;
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "9px 11px", border: "1px solid #cfd9e2", borderRadius: 8,
  fontSize: 14, background: "#fff", color: NAVY,
};
const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: "#4a5b6b", marginBottom: 5, display: "block" };

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset style={{ border: "1px solid #dbe3ea", borderRadius: 12, padding: "16px 18px", margin: 0, background: "#fff" }}>
      <legend style={{ fontSize: 12.5, fontWeight: 800, color: NAVY, padding: "0 8px" }}>
        <span style={{ color: TEAL }}>{n}.</span> {title}
      </legend>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>{children}</div>
    </fieldset>
  );
}

export function YeniTirForm({ firmalar, brokerlar, tarif }: { firmalar: Firma[]; brokerlar: Broker[]; tarif: TarifConfig }) {
  const [f, setF] = useState({
    yuk: "", vip: false, korpuNovu: "tir", texnikaNovu: "minik", uzunluq: "",
    qosqu: false, ikiQatDartma: false, ikiQatSurucu: false,
    dolu: true, ton: "", m2: "", bizimLowbed: false, idxal: false, aciqYuk: false,
  });
  const set = (k: string, v: unknown) => setF((p) => ({ ...p, [k]: v }));

  const netice = useMemo(() => {
    const sahe: KorpuSahaleri = {
      korpuNovu: f.korpuNovu, texnikaNovu: f.texnikaNovu,
      qosqu: f.qosqu, uzunluq: f.uzunluq ? Number(f.uzunluq) : undefined,
      ikiQatDartma: f.ikiQatDartma, ikiQatSurucu: f.ikiQatSurucu,
      dolu: f.dolu, ton: f.ton ? Number(f.ton) : undefined, m2: f.m2 ? Number(f.m2) : undefined,
      bizimLowbed: f.bizimLowbed, idxal: f.idxal, aciqYuk: f.aciqYuk, vip: f.vip,
    };
    try { return tirinKorpuPulu(sahe, tarif); } catch { return null; }
  }, [f, tarif]);

  const tesnifat = f.vip ? "VIP" : yukTesnifati(f.yuk || "");
  const tesnifatReng = tesnifat === "VIP" ? "#b7791f" : tesnifat === "TECILI" ? "#c23a2b" : "#56687a";

  const txt = (name: string, label: string, opts: { req?: boolean; placeholder?: string } = {}) => (
    <div>
      <label style={labelStyle}>{label}{opts.req ? " *" : ""}</label>
      <input name={name} required={opts.req} placeholder={opts.placeholder} style={inputStyle} />
    </div>
  );
  const chk = (k: keyof typeof f, l: string) => (
    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, cursor: "pointer" }}>
      <input type="checkbox" name={k} checked={f[k] as boolean} onChange={(e) => set(k, e.target.checked)} />
      {l}
    </label>
  );

  return (
    <form action={yeniTirElaveEt} style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 22, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        <Section n={1} title="Sürücü">
          {txt("surucuAd", "Ad, soyad", { placeholder: "Ad Soyad" })}
          {txt("passport", "Passport №", { placeholder: "AZE1234567" })}
          {txt("surucuOlke", "Ölkəsi", { placeholder: "Azərbaycan" })}
        </Section>

        <Section n={2} title="Nəqliyyat vasitəsi">
          {txt("nisan", "Dartıcı nömrəsi", { req: true, placeholder: "90-AB-123" })}
          {txt("qosquNisan", "Qoşqu nömrəsi", { placeholder: "90-CD-456" })}
          <div>
            <label style={labelStyle}>Firma *</label>
            <select name="firmaId" required style={inputStyle} defaultValue={firmalar[0]?.id ?? ""}>
              {firmalar.map((x) => <option key={x.id} value={x.id}>{x.ad}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Nəqliyyatın forması *</label>
            <select name="korpuNovu" style={inputStyle} value={f.korpuNovu} onChange={(e) => set("korpuNovu", e.target.value)}>
              {KORPU_NOVLERI.map((x) => <option key={x.v} value={x.v}>{x.l}</option>)}
            </select>
          </div>
          {f.korpuNovu === "tir" && (
            <div>
              <label style={labelStyle}>Ölçü / uzunluq (m)</label>
              <input name="uzunluq" type="number" step="0.1" min="0" placeholder={f.qosqu ? "13.5" : "16.5"}
                style={inputStyle} value={f.uzunluq} onChange={(e) => set("uzunluq", e.target.value)} />
            </div>
          )}
          {f.korpuNovu === "texnika" && (
            <div>
              <label style={labelStyle}>Texnika növü</label>
              <select name="texnikaNovu" style={inputStyle} value={f.texnikaNovu} onChange={(e) => set("texnikaNovu", e.target.value)}>
                {TEXNIKA_NOVLERI.map((x) => <option key={x.v} value={x.v}>{x.l}</option>)}
              </select>
            </div>
          )}
          {f.korpuNovu === "lowbed" && (
            <div>
              <label style={labelStyle}>Tonaj (dolu üçün)</label>
              <input name="ton" type="number" min="0" style={inputStyle} value={f.ton} onChange={(e) => set("ton", e.target.value)} />
            </div>
          )}
          {f.korpuNovu === "yer_yuku" && (
            <div>
              <label style={labelStyle}>Sahə (kv.m)</label>
              <input name="m2" type="number" min="0" style={inputStyle} value={f.m2} onChange={(e) => set("m2", e.target.value)} />
            </div>
          )}
          <div>
            <label style={labelStyle}>Yükün çəkisi (kg)</label>
            <input name="cekiKg" type="number" min="0" placeholder="məs. 24000" style={inputStyle} />
            <p style={{ margin: "6px 2px 0", fontSize: 12, color: "#4a5b6b" }}>Gəmi tutumu (çəki limiti) üçün — tona çevrilir.</p>
          </div>
        </Section>

        <Section n={3} title="Yük və sənəd">
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={labelStyle}>Yükün tərkibi *</label>
            <input name="yuk" required placeholder="məs. Soyudulmuş ət (+4°C)" style={inputStyle}
              value={f.yuk} onChange={(e) => set("yuk", e.target.value)} />
            <p style={{ margin: "6px 2px 0", fontSize: 12, color: "#4a5b6b" }}>
              Avtomatik təsnifat: <b style={{ color: tesnifatReng }}>{tesnifat}</b>
            </p>
          </div>
          {txt("menseOlke", "Mənşə ölkə (haradan)", { placeholder: "Türkiyə" })}
          {txt("teyinatOlke", "Təyinat ölkə (hara)", { placeholder: "Qazaxıstan" })}
          {txt("teyinat", "Təyinat məntəqəsi (bərə)", { placeholder: "Aktau" })}
          <div>
            <label style={labelStyle}>Sənədin forması</label>
            <select name="senedFormasi" style={inputStyle} defaultValue="">
              <option value="">—</option>
              {SENED_FORMALARI.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
        </Section>

        <Section n={4} title="Broker və ödəniş">
          <div>
            <label style={labelStyle}>Broker firma</label>
            <select name="brokerId" style={inputStyle} defaultValue="">
              <option value="">Broker yoxdur</option>
              {brokerlar.map((x) => <option key={x.id} value={x.id}>{x.ad}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Ödəniş forması</label>
            <select name="odenisFormasi" style={inputStyle} defaultValue="Nağd">
              {ODENIS_FORMALARI.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
        </Section>

        <Section n={5} title="Körpü seçimləri">
          <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", gap: "10px 20px" }}>
            {f.korpuNovu === "tir" && <>{chk("qosqu", "Dartıcısız qoşqu (+ dartma-çıxarma)")}{f.qosqu && chk("ikiQatDartma", "İki qat dartma-çıxarma")}</>}
            {f.korpuNovu === "texnika" && chk("ikiQatSurucu", "İki qat sürücü xidməti")}
            {f.korpuNovu === "lowbed" && chk("dolu", "Dolu")}
            {f.korpuNovu === "yer_yuku" && chk("bizimLowbed", "Low bed xidmətini biz veririk")}
            {chk("idxal", "İdxal (+18%)")}
            {chk("aciqYuk", "Açıq / çıxıntılı yük (+40%)")}
            {chk("vip", "VIP prioritet (+1180$)")}
          </div>
        </Section>
      </div>

      {/* Sağ: canlı körpü preview */}
      <aside style={{ position: "sticky", top: 20, background: "#fff", border: "1px solid #dbe3ea", borderRadius: 14, padding: 18, boxShadow: "0 8px 24px rgba(11,31,51,.06)" }}>
        <h3 style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 800, color: NAVY }}>Körpü pulu</h3>
        <p style={{ margin: "0 0 12px", fontSize: 12, color: "#4a5b6b" }}>Canlı hesablanır</p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {netice?.setirler.map((x, i) => (
            <li key={i} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "7px 0", borderBottom: "1px dashed #e3eaf0", fontSize: 12.5 }}>
              <span>{x.ad}</span>
              <span style={{ fontFamily: "ui-monospace, monospace", color: "#4a5b6b", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{x.mebleg.toFixed(2).replace(".", ",")}</span>
            </li>
          ))}
        </ul>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 12, paddingTop: 12, borderTop: `2px solid ${NAVY}` }}>
          <span style={{ fontWeight: 800, color: NAVY }}>Cəmi</span>
          <span style={{ fontFamily: "ui-monospace, monospace", fontWeight: 800, fontSize: 18, color: TEAL, fontVariantNumeric: "tabular-nums" }}>
            {netice ? usd(netice.cem) : "—"}
          </span>
        </div>
        <button type="submit" style={{ marginTop: 16, width: "100%", padding: "11px 14px", background: TEAL, color: "#fff", border: "none", borderRadius: 9, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
          Növbəyə əlavə et
        </button>
        <a href="/novbe" style={{ display: "block", textAlign: "center", marginTop: 10, fontSize: 13, color: "#4a5b6b", textDecoration: "none" }}>Ləğv et</a>
      </aside>
    </form>
  );
}
