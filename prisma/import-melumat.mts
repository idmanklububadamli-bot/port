// MELUMAT reyestrini (real data) Supabase-ə import edir — saxta seed-i əvəz edir.
// Firma (Şirkət adı) və Broker (əlaqələndirən) AYRI qeyd olunur.
// İşə salmaq: npx tsx prisma/import-melumat.mts
import "dotenv/config";
import * as XLSX from "xlsx";
import { readFileSync, readdirSync } from "node:fs";
import { prisma } from "../src/lib/db";
import { yukTesnifati, foldAz } from "../src/lib/domain";

const dir = "C:/Users/lenovo/Downloads";
const fname = readdirSync(dir).find((x) => /^MELUMAT.*\.xlsx$/i.test(x) && !x.startsWith("~$"))!;
console.log("Fayl:", fname);

const VERQLER: { ad: string; kat: string; qosqu: boolean }[] = [
  { ad: "QAZAXISTAN TIR", kat: "QAZAXISTAN_TIR", qosqu: false },
  { ad: "QAZAXISTAN QOŞQU", kat: "QAZAXISTAN_QOSQU", qosqu: true },
  { ad: "TURKMEN-TIR-ari", kat: "TURKMEN_TIR", qosqu: false },
  { ad: "TURKMEN QOSQU", kat: "TURKMEN_QOSQU", qosqu: true },
];

const s = (v: unknown) => String(v ?? "").trim();
const brokerNormal = (v: string) => {
  const f = foldAz(v);
  if (f.startsWith("ferdi")) return "FERDI"; // FERDI, FERDI+1C, FERDI=1C, FERDI-1C → FERDI
  return v.trim();
};

async function main() {
  console.log("Parse (16MB, ~25s)...");
  const wb = XLSX.read(readFileSync(dir + "/" + fname), { type: "buffer", cellDates: false, cellStyles: false });

  type Sətir = {
    girisNo: string; surucuAd: string; passport: string; vetendaslik: string; sened: string;
    marka: string; nisan: string; qosquNisan: string; mense: string; teyinat: string;
    firmaAd: string; broker: string; yuk: string; girisT: string; yuklenmeT: string;
    uzunluq: number | null; mebleg: number | null; kat: string; qosqu: boolean;
  };
  const setirler: Sətir[] = [];
  const firmaAdlar = new Set<string>();
  const brokerAdlar = new Set<string>();

  for (const v of VERQLER) {
    const ws = wb.Sheets[v.ad];
    if (!ws) { console.log("⚠️ vərəq tapılmadı:", v.ad); continue; }
    const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, blankrows: false, defval: "" });
    const hi = rows.findIndex((r) => r.some((c) => foldAz(s(c)).includes("soyadi")));
    if (hi < 0) { console.log("⚠️ başlıq tapılmadı:", v.ad); continue; }
    let n = 0;
    for (const r of rows.slice(hi + 1)) {
      const girisNo = s(r[0]), surucuAd = s(r[1]);
      if (!girisNo && !surucuAd) continue;
      if (foldAz(surucuAd).includes("soyadi")) continue; // təkrar başlıq
      const firmaAd = s(r[10]) || s(r[11]) || "NAMƏLUM";
      const broker = brokerNormal(s(r[11]));
      firmaAdlar.add(firmaAd);
      if (broker) brokerAdlar.add(broker);
      const uz = Number(s(r[15]).replace(",", ".")); const mb = Number(s(r[16]).replace(/[^\d.\-]/g, ""));
      setirler.push({
        girisNo, surucuAd, passport: s(r[2]), vetendaslik: s(r[3]), sened: s(r[4]),
        marka: s(r[5]), nisan: s(r[6]), qosquNisan: s(r[7]), mense: s(r[8]), teyinat: s(r[9]),
        firmaAd, broker, yuk: s(r[12]), girisT: s(r[13]), yuklenmeT: s(r[14]),
        uzunluq: isNaN(uz) ? null : uz, mebleg: isNaN(mb) ? null : mb, kat: v.kat, qosqu: v.qosqu,
      });
      n++;
    }
    console.log(`  ${v.ad}: ${n} sətir`);
  }
  console.log(`CƏMİ: ${setirler.length} tır · ${firmaAdlar.size} firma · ${brokerAdlar.size} broker`);

  // Köhnə (saxta) datanı sil — user/tarif/reys qalır
  console.log("Köhnə data silinir...");
  await prisma.statusLog.deleteMany();
  await prisma.odenis.deleteMany();
  await prisma.tir.deleteMany();
  await prisma.surucu.deleteMany();
  await prisma.broker.deleteMany();
  await prisma.firma.deleteMany();

  // Firma və Broker AYRI yarat
  console.log("Firma və broker yaradılır...");
  const firmaMap = new Map<string, string>();
  for (const ad of firmaAdlar) {
    const f = await prisma.firma.create({ data: { ad } });
    firmaMap.set(ad, f.id);
  }
  const brokerMap = new Map<string, string>();
  for (const ad of brokerAdlar) {
    const b = await prisma.broker.create({ data: { ad, tesdiqlenib: true } });
    brokerMap.set(ad, b.id);
  }

  // Tır qeydləri (batch)
  console.log("Tırlar import olunur (batch)...");
  const now = new Date();
  const data = setirler.map((t) => ({
    nisan: t.nisan || t.girisNo || "—",
    qosquNisan: t.qosquNisan || null,
    firmaId: firmaMap.get(t.firmaAd)!,
    brokerId: t.broker ? brokerMap.get(t.broker) ?? null : null,
    yuk: t.yuk || "—",
    teyinat: t.teyinat || "—",
    tesnifat: yukTesnifati(t.yuk),
    merhele: t.yuklenmeT ? "GETDI" : "NOVBEDE", // yükləndi/getdi, yoxsa gözləyir
    gelisVaxti: now,
    korpuNovu: "tir",
    qosqu: t.qosqu,
    uzunluq: t.uzunluq,
    menseOlke: t.mense || null,
    teyinatOlke: t.teyinat || null,
    senedFormasi: t.sened || null,
    girisNo: t.girisNo || null,
    vetendaslik: t.vetendaslik || null,
    avtomobilMarkasi: t.marka || null,
    surucuAd: t.surucuAd || null,
    passport: t.passport || null,
    girisTarixi: t.girisT || null,
    yuklenmeTarixi: t.yuklenmeT || null,
    kateqoriya: t.kat,
    mebleg: t.mebleg,
    korpuPulu: 0,
  }));
  const B = 300;
  for (let i = 0; i < data.length; i += B) {
    await prisma.tir.createMany({ data: data.slice(i, i + B) });
    process.stdout.write(`\r  ${Math.min(i + B, data.length)}/${data.length}`);
  }
  console.log("\n✔ Import tamamlandı.");
  console.log("Yekun:", {
    firma: await prisma.firma.count(),
    broker: await prisma.broker.count(),
    tir: await prisma.tir.count(),
    novbede: await prisma.tir.count({ where: { merhele: "NOVBEDE" } }),
  });
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
