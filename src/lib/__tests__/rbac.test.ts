// RBAC icazə matrisinin yoxlanması.
import { test } from "node:test";
import assert from "node:assert/strict";
import { icaze, rolunIcazeleri, ICAZE_SIYAHISI } from "../rbac";

test("ADMIN bütün icazələrə sahibdir", () => {
  for (const a of ICAZE_SIYAHISI) assert.equal(icaze("ADMIN", a), true);
  assert.equal(rolunIcazeleri("ADMIN").length, ICAZE_SIYAHISI.length);
});

test("tarif:idareEt yalnız ADMIN-ə açıqdır", () => {
  assert.equal(icaze("ADMIN", "tarif:idareEt"), true);
  assert.equal(icaze("OPERATOR", "tarif:idareEt"), false);
  assert.equal(icaze("FINANCE", "tarif:idareEt"), false);
});

test("FINANCE ödəniş qəbul edə bilər, növbəni idarə edə bilməz", () => {
  assert.equal(icaze("FINANCE", "odenis:qebul"), true);
  assert.equal(icaze("FINANCE", "novbe:idareEt"), false);
});

test("GATE yalnız qapı girişi edə bilər, ödəniş yox", () => {
  assert.equal(icaze("GATE", "gate:giris"), true);
  assert.equal(icaze("GATE", "odenis:qebul"), false);
});

test("AGENT tırı qeydiyyat edə bilər, ödənişə baxa bilməz", () => {
  assert.equal(icaze("AGENT", "tir:qeydiyyat"), true);
  assert.equal(icaze("AGENT", "odenis:bax"), false);
});

test("OPERATOR növbə + firma idarə edir, tarif dəyişə bilməz", () => {
  assert.equal(icaze("OPERATOR", "novbe:idareEt"), true);
  assert.equal(icaze("OPERATOR", "firma:idareEt"), true);
  assert.equal(icaze("OPERATOR", "tarif:idareEt"), false);
});
