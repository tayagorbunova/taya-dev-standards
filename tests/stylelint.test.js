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

test("allows a fluid font size with clamp and rem or token limits", async () => {
  assert.deepEqual(await ruleIds(".title { font-size: clamp(1rem, 0.8rem + 1vw, 1.5rem); }"), []);
  assert.deepEqual(
    await ruleIds(
      ".title { font-size: clamp(var(--font-size-small), 0.8rem + 1vw, var(--font-size-large)); }",
    ),
    [],
  );
});

test("rejects a font size in vw alone", async () => {
  assert.deepEqual(await ruleIds(".title { font-size: 2vw; }"), [
    "declaration-property-value-allowed-list",
    "declaration-property-value-disallowed-list",
  ]);
});

test("allows currentcolor in any case", async () => {
  assert.deepEqual(await ruleIds(".icon { fill: currentcolor; stroke: CurrentColor; }"), []);
});

test("allows system colours such as ButtonText", async () => {
  assert.deepEqual(
    await ruleIds(
      "@media (forced-colors: active) { .button { color: ButtonText; background: ButtonFace; border-color: ButtonBorder; } }",
    ),
    [],
  );
});

test("rejects vw in a font size outside clamp with rem limits", async () => {
  assert.deepEqual(await ruleIds(".title { font-size: calc(2vw); }"), [
    "declaration-property-value-disallowed-list",
  ]);
});

test("rejects a fluid font size with vw limits", async () => {
  assert.deepEqual(await ruleIds(".title { font-size: clamp(1vw, 2vw, 3vw); }"), [
    "declaration-property-value-disallowed-list",
  ]);
});

test("rejects vw outside clamp in a font size split over several lines", async () => {
  const css = `.title {
  font-size: max(
    var(--font-size-small),
    calc(var(--font-size-small) * 0.5 + 4vw)
  );
}`;

  assert.deepEqual(await ruleIds(css), ["declaration-property-value-disallowed-list"]);
});
