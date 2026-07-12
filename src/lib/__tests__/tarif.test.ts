// Körpü pulu hesablama mühərrikinin açar ssenariləri.
// İşə salmaq:  node --test src/lib/__tests__/tarif.test.ts   (Node ≥ 23, native TS)
import { test } from "node:test";
import assert from "node:assert/strict";
import { hesablaKorpuPulu } from "../tarif";

test("sürücülü tır (16.5m) özü gedir = 38.94 (dartma YOX)", () => {
  const r = hesablaKorpuPulu({ novu: "tir" }); // qosqu=false → yalnız metr
  assert.equal(r.cem, 38.94); // 16.5 × 2.36
});

test("dartıcısız qoşqu + dartma-çıxarma = 102.66", () => {
  const r = hesablaKorpuPulu({ novu: "tir", qosqu: true });
  assert.equal(r.cem, 102.66); // 31.86 + 70.80
});

test("iki qat dartma-çıxarma qoşquya = 173.46", () => {
  const r = hesablaKorpuPulu({ novu: "tir", qosqu: true, ikiQatDartma: true });
  assert.equal(r.cem, 173.46); // 31.86 + 70.80 + 70.80
});

test("avtobus/traktor idxal = 283.2", () => {
  const r = hesablaKorpuPulu({ novu: "texnika", tip: "avtobus_traktor", idxal: true });
  assert.equal(r.cem, 283.2); // (200 + 40) × 1.18
});

test("avtobus/traktor iki qat sürücü = 280", () => {
  const r = hesablaKorpuPulu({ novu: "texnika", tip: "avtobus_traktor", ikiQatSurucu: true });
  assert.equal(r.cem, 280); // 200 + 40 + 40
});

test("minik avtomobili = 48", () => {
  const r = hesablaKorpuPulu({ novu: "texnika", tip: "minik" });
  assert.equal(r.cem, 48); // 40 + 8
});

test("çən tipli + təhlükəli yük = 436", () => {
  const r = hesablaKorpuPulu({ novu: "texnika", tip: "cen_tehlukeli" });
  assert.equal(r.cem, 436); // 236 + 200
});

test("təhlükəli yük = 236", () => {
  const r = hesablaKorpuPulu({ novu: "tehlukeli" });
  assert.equal(r.cem, 236); // 200 + 18%
});

test("dolu low bed 120 ton = 20 (101–150 pilləsi)", () => {
  const r = hesablaKorpuPulu({ novu: "lowbed", dolu: true, ton: 120 });
  assert.equal(r.cem, 20);
});

test("dolu low bed pillələri", () => {
  assert.equal(hesablaKorpuPulu({ novu: "lowbed", dolu: true, ton: 100 }).cem, 15);
  assert.equal(hesablaKorpuPulu({ novu: "lowbed", dolu: true, ton: 200 }).cem, 30);
  assert.equal(hesablaKorpuPulu({ novu: "lowbed", dolu: true, ton: 250 }).cem, 50);
  assert.equal(hesablaKorpuPulu({ novu: "lowbed", dolu: false }).cem, 5); // boş
});

test("açıq/çıxıntılı yük +40% (low bed 120t üstünə)", () => {
  const r = hesablaKorpuPulu({ novu: "lowbed", dolu: true, ton: 120, aciqYuk: true });
  assert.equal(r.cem, 28); // 20 + 40% (8)
});

test("açıq yük əvvəl, idxal sonra tətbiq olunur (minik)", () => {
  const r = hesablaKorpuPulu({ novu: "texnika", tip: "minik", aciqYuk: true, idxal: true });
  // 48 → +40% = 67.2 → +18% = 79.3
  assert.equal(r.cem, 79.3);
});

test("yer yükü + bizim low bed xidməti", () => {
  const r = hesablaKorpuPulu({ novu: "yer_yuku", m2: 10, bizimLowbed: true });
  assert.equal(r.cem, 618); // 10×50 + 100×1.18(=118)
});

test("gəmi / kiçik gəmi baza = 1000", () => {
  const r = hesablaKorpuPulu({ novu: "gemi" });
  assert.equal(r.cem, 1000);
});

test("VIP = körpü + 1180 (sabit prioritet rüsumu)", () => {
  // adi tır 38.94 + 1180 (Nurlanın nümunəsi: 1180 + 38.94)
  assert.equal(hesablaKorpuPulu({ novu: "tir", vip: true }).cem, 1218.94);
  // dartıcısız qoşqu 102.66 + 1180
  assert.equal(hesablaKorpuPulu({ novu: "tir", qosqu: true, vip: true }).cem, 1282.66);
  // çən təhlükəli 436 + 1180
  assert.equal(hesablaKorpuPulu({ novu: "texnika", tip: "cen_tehlukeli", vip: true }).cem, 1616);
});

test("VIP olmayanda körpü dəyişmir", () => {
  assert.equal(hesablaKorpuPulu({ novu: "tir" }).cem, 38.94);
});

test("nəticə auditə açıq sətirlər qaytarır", () => {
  const r = hesablaKorpuPulu({ novu: "tir", qosqu: true });
  assert.equal(r.setirler.length, 2); // qoşqu + dartma
  assert.equal(r.altToplam, 102.66);
});
