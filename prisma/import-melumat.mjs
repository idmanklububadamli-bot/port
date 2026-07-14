// MELUMAT reyestrini Supabase-ə import (plain node — sürətli). Firma və Broker AYRI.
// node prisma/import-melumat.mjs   (arxa planda işlədilir)
import "dotenv/config";
import * as XLSX from "xlsx";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const LOG = "prisma/import.log";
const log = (m) => { const line = `[${new Date().toISOString()}] ${m}`; console.log(line); try { writeFileSync(LOG, line + "\n", { flag: "a" }); } catch {} };

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } }) });

const fold = (s) => String(s ?? "").replace(/[əƏ]/g, "e").replace(/[ıİIi]/g, "i").replace(/[üÜ]/g, "u").replace(/[öÖ]/g, "o").replace(/[şŞ]/g, "s").replace(/[çÇ]/g, "c").replace(/[ğĞ]/g, "g").toLowerCase();
const TEC = ["et dondurul", "dondurul", "donmus", "dondurma", "soyudul", "sud", "toyuq", "heyvan", "bitki", "meyve", "banan", "bali", "yogurt", "ikra", "kuru", "krevetka", "pendir", "partlayici", "detonator", "detenator", "canli"];
const tesnif = (y) => (TEC.some((k) => fold(y).includes(k)) ? "TECILI" : "NORMAL");
const s = (v) => String(v ?? "").trim();
const brk = (v) => (fold(v).startsWith("ferdi") ? "FERDI" : v.trim());

try {
  const dir = "C:/Users/lenovo/Downloads";
  const fname = readdirSync(dir).find((x) => /^MELUMAT.*\.xlsx$/i.test(x) && !x.startsWith("~$"));
  log("Parse başladı: " + fname);
  const wb = XLSX.read(readFileSync(dir + "/" + fname), { type: "buffer", cellStyles: false });
  log("Parse bitdi");

  // Yaddaşa yüngül — sheet_to_json (dense array, OOM) əvəzinə birbaşa xana oxu.
  const cell = (ws, r, c) => { const x = ws[XLSX.utils.encode_cell({ r, c })]; return x ? String(x.v ?? "").trim() : ""; };
  const VS = [["QAZAXISTAN TIR", "QAZAXISTAN_TIR", false], ["QAZAXISTAN QOŞQU", "QAZAXISTAN_QOSQU", true], ["TURKMEN-TIR-ari", "TURKMEN_TIR", false], ["TURKMEN QOSQU", "TURKMEN_QOSQU", true]];
  const rows = [], firmas = new Set(), brokers = new Set();
  for (const [ad, kat, qosqu] of VS) {
    const ws = wb.Sheets[ad]; if (!ws || !ws["!ref"]) { log("yox: " + ad); continue; }
    const rg = XLSX.utils.decode_range(ws["!ref"]);
    let hr = -1;
    for (let r = rg.s.r; r <= Math.min(rg.e.r, rg.s.r + 12); r++) {
      for (let c = 0; c <= 3; c++) { if (fold(cell(ws, r, c)).includes("soyadi")) { hr = r; break; } }
      if (hr >= 0) break;
    }
    if (hr < 0) { log("başlıq yox: " + ad); continue; }
    let n = 0;
    for (let r = hr + 1; r <= rg.e.r; r++) {
      const g = cell(ws, r, 0), sa = cell(ws, r, 1); if (!g && !sa) continue; if (fold(sa).includes("soyadi")) continue;
      const fa = cell(ws, r, 10) || cell(ws, r, 11) || "NAMƏLUM"; const b = brk(cell(ws, r, 11));
      firmas.add(fa); if (b) brokers.add(b);
      const uz = Number(cell(ws, r, 15).replace(",", ".")), mb = Number(cell(ws, r, 16).replace(/[^\d.\-]/g, ""));
      rows.push({ g, sa, pas: cell(ws, r, 2), vet: cell(ws, r, 3), sen: cell(ws, r, 4), mar: cell(ws, r, 5), nis: cell(ws, r, 6), qn: cell(ws, r, 7), men: cell(ws, r, 8), tey: cell(ws, r, 9), fa, b, yuk: cell(ws, r, 12), gt: cell(ws, r, 13), yt: cell(ws, r, 14), uz: isNaN(uz) ? null : uz, mb: isNaN(mb) ? null : mb, kat, qosqu });
      n++;
    }
    log(`  ${ad}: ${n}`);
  }
  log(`CƏMİ ${rows.length} tır · ${firmas.size} firma · ${brokers.size} broker`);

  log("Köhnə data silinir...");
  await prisma.statusLog.deleteMany(); await prisma.odenis.deleteMany(); await prisma.tir.deleteMany();
  await prisma.surucu.deleteMany(); await prisma.broker.deleteMany(); await prisma.firma.deleteMany();

  log("Firma yaradılır (" + firmas.size + ")...");
  const fM = new Map();
  const firmaArr = [...firmas];
  for (let i = 0; i < firmaArr.length; i += 200) {
    await prisma.firma.createMany({ data: firmaArr.slice(i, i + 200).map((ad) => ({ ad })) });
  }
  for (const f of await prisma.firma.findMany({ select: { id: true, ad: true } })) fM.set(f.ad, f.id);

  log("Broker yaradılır (" + brokers.size + ")...");
  const bM = new Map();
  for (const ad of brokers) { const b = await prisma.broker.create({ data: { ad, tesdiqlenib: true } }); bM.set(ad, b.id); }

  log("Tırlar import (" + rows.length + ")...");
  const now = new Date();
  const data = rows.map((t) => ({ nisan: t.nis || t.g || "—", qosquNisan: t.qn || null, firmaId: fM.get(t.fa), brokerId: t.b ? bM.get(t.b) ?? null : null, yuk: t.yuk || "—", teyinat: t.tey || "—", tesnifat: tesnif(t.yuk), merhele: t.yt ? "GETDI" : "NOVBEDE", gelisVaxti: now, korpuNovu: "tir", qosqu: t.qosqu, uzunluq: t.uz, menseOlke: t.men || null, teyinatOlke: t.tey || null, senedFormasi: t.sen || null, girisNo: t.g || null, vetendaslik: t.vet || null, avtomobilMarkasi: t.mar || null, surucuAd: t.sa || null, passport: t.pas || null, girisTarixi: t.gt || null, yuklenmeTarixi: t.yt || null, kateqoriya: t.kat, mebleg: t.mb, korpuPulu: 0 }));
  for (let i = 0; i < data.length; i += 300) { await prisma.tir.createMany({ data: data.slice(i, i + 300) }); log(`  ${Math.min(i + 300, data.length)}/${data.length}`); }

  log("✔ BİTDİ: firma=" + (await prisma.firma.count()) + " broker=" + (await prisma.broker.count()) + " tir=" + (await prisma.tir.count()) + " novbede=" + (await prisma.tir.count({ where: { merhele: "NOVBEDE" } })));
} catch (e) {
  log("XƏTA: " + (e?.message || e));
} finally {
  await prisma.$disconnect();
}
