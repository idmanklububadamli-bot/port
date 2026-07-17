// Mərhələ state-machine-nin yoxlanması — atlama qadağan, rol keçidə uyğun olmalı.
import { test } from "node:test";
import assert from "node:assert/strict";
import { keceBiler, sonrakiMerhele, mumkunKecid, GEDEN_AXIN } from "../workflow";

test("gedən axın sırası doğrudur", () => {
  assert.deepEqual(GEDEN_AXIN, ["GELDI", "GOMRUK", "PARKOVKA", "TERMINAL", "NOVBEDE", "GETDI"]);
});

test("sonrakiMerhele bir addım irəli qaytarır", () => {
  assert.equal(sonrakiMerhele("GELDI"), "GOMRUK");
  assert.equal(sonrakiMerhele("NOVBEDE"), "GETDI");
  assert.equal(sonrakiMerhele("GETDI"), null);
});

test("mərhələ ATLANA bilməz (Gəldi → Terminal qadağan)", () => {
  const r = keceBiler("GELDI", "TERMINAL", "OPERATOR");
  assert.equal(r.olar, false);
});

test("gömrük yalnız GOMRUK/OPERATOR/ADMIN keçidi (Gəldi → Gömrük)", () => {
  assert.equal(keceBiler("GELDI", "GOMRUK", "GOMRUK").olar, true);
  assert.equal(keceBiler("GELDI", "GOMRUK", "OPERATOR").olar, true);
  assert.equal(keceBiler("GELDI", "GOMRUK", "ADMIN").olar, true);
  // Səlahiyyəti olmayan rol:
  assert.equal(keceBiler("GELDI", "GOMRUK", "GATE").olar, false);
  assert.equal(keceBiler("GELDI", "GOMRUK", "FINANCE").olar, false);
});

test("gəmiyə yükləmə yalnız NÖVBƏDƏN və yalnız OPERATOR-la (Növbə → Getdi)", () => {
  assert.equal(keceBiler("NOVBEDE", "GETDI", "OPERATOR").olar, true);
  assert.equal(keceBiler("NOVBEDE", "GETDI", "GOMRUK").olar, false);
  // Növbədə deyil, terminaldan yükləmə qadağan:
  assert.equal(keceBiler("TERMINAL", "GETDI", "OPERATOR").olar, false);
});

test("gələn axın: PARKOVKA → GETDI buraxılış icazəsi", () => {
  assert.equal(keceBiler("PARKOVKA", "GETDI", "OPERATOR", "GELEN").olar, true);
  assert.equal(keceBiler("PARKOVKA", "GETDI", "GOMRUK", "GELEN").olar, false);
});

test("mumkunKecid rola görə növbəti addımı verir", () => {
  const k = mumkunKecid("PARKOVKA", "TERMINAL");
  assert.equal(k?.to, "TERMINAL");
  assert.equal(k?.olar, true);
  // Səlahiyyəti olmayan rol üçün to var, amma olar=false:
  const k2 = mumkunKecid("PARKOVKA", "GATE");
  assert.equal(k2?.to, "TERMINAL");
  assert.equal(k2?.olar, false);
});
