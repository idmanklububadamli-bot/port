// Onboarding validasiya və hazırlıq statusunun yoxlanması (pure).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  voenDuzgundurmu,
  firmaOnboardingStatus,
  surucuOnboardingStatus,
  brokerOnboardingStatus,
} from "../onboarding";

test("VÖEN 10 rəqəm olmalıdır", () => {
  assert.equal(voenDuzgundurmu("1400123456"), true);
  assert.equal(voenDuzgundurmu("140012345"), false); // 9 rəqəm
  assert.equal(voenDuzgundurmu("14001234567"), false); // 11 rəqəm
  assert.equal(voenDuzgundurmu("14001234AB"), false); // hərf
});

test("firma: bütün sənədlər olanda hazırdır", () => {
  const s = firmaOnboardingStatus({ voen: "1400123456", lisenziya: "L-123", ticaretPalatasi: "TP-9" });
  assert.equal(s.hazir, true);
  assert.deepEqual(s.catismayan, []);
});

test("firma: çatışmayan sənədlər sadalanır", () => {
  const s = firmaOnboardingStatus({ voen: "140", lisenziya: null, ticaretPalatasi: "" });
  assert.equal(s.hazir, false);
  assert.equal(s.catismayan.length, 3);
});

test("sürücü: sığorta + təlim + şəxsiyyət tələb olunur", () => {
  assert.equal(
    surucuOnboardingStatus({ sexsiyyet: "AZE123", sosialSigorta: true, tehlukesizlikTelimi: true }).hazir,
    true,
  );
  const s = surucuOnboardingStatus({ sexsiyyet: "AZE123", sosialSigorta: true, tehlukesizlikTelimi: false });
  assert.equal(s.hazir, false);
  assert.deepEqual(s.catismayan, ["Təhlükəsizlik təlimi"]);
});

test("broker: vəsiqə + təsdiq tələb olunur", () => {
  assert.equal(brokerOnboardingStatus({ vesiqe: "BR-1", tesdiqlenib: true }).hazir, true);
  assert.equal(brokerOnboardingStatus({ vesiqe: "BR-1", tesdiqlenib: false }).hazir, false);
  assert.equal(brokerOnboardingStatus({ vesiqe: null, tesdiqlenib: false }).catismayan.length, 2);
});
