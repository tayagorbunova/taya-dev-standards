import assert from "node:assert/strict";
import { test } from "node:test";
import stylelint from "stylelint";

async function ruleIds(code) {
  const { results } = await stylelint.lint({
    code,
    config: { extends: ["taya-dev-standards/stylelint"] },
  });

  return results[0].warnings.map((warning) => warning.rule);
}

test("rejects a raw colour value", async () => {
  assert.deepEqual(await ruleIds(".card { color: #1d1d1f; }"), [
    "declaration-property-value-allowed-list",
  ]);
});

test("allows a colour from a design token", async () => {
  assert.deepEqual(await ruleIds(".card { color: var(--color-text); }"), []);
});

test("rejects a font size in px", async () => {
  assert.deepEqual(await ruleIds(".card { font-size: 16px; }"), [
    "declaration-property-unit-allowed-list",
    "declaration-property-value-allowed-list",
  ]);
});

test("rejects vh", async () => {
  assert.deepEqual(await ruleIds(".hero { min-height: 100vh; }"), ["unit-disallowed-list"]);
});
