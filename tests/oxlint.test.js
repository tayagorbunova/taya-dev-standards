import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";

const OXLINT = path.join(import.meta.dirname, "..", "node_modules", ".bin", "oxlint");

const SAMPLE_PROJECT = path.join(import.meta.dirname, "sample-project");

function ruleIds(file) {
  const result = spawnSync(OXLINT, ["--format", "json", file], {
    cwd: SAMPLE_PROJECT,
    encoding: "utf8",
  });

  return JSON.parse(result.stdout).diagnostics.map((diagnostic) => diagnostic.code);
}

test("rejects a code comment", () => {
  assert.deepEqual(ruleIds("comment.ts"), ["standards(no-comments)"]);
});

test("allows tool directives such as oxlint-disable with a reason", () => {
  assert.deepEqual(ruleIds("tool-directives.ts"), []);
});

test("rejects a ternary inside JSX", () => {
  assert.deepEqual(ruleIds("jsx-ternary.tsx"), ["standards(no-jsx-ternary)"]);
});

test("rejects a hard-coded element id", () => {
  assert.deepEqual(ruleIds("element-id.tsx"), ["standards(no-hard-coded-id)"]);
});

test("rejects a folder name that isn't in kebab case", () => {
  assert.deepEqual(ruleIds("snake_case/file.ts"), ["standards(kebab-case-folders)"]);
});

test("rejects a call to a deprecated function", () => {
  assert.deepEqual(ruleIds("deprecated.ts"), ["typescript(no-deprecated)"]);
});

test("rejects a hook called inside a condition", () => {
  assert.deepEqual(ruleIds("conditional-hook.ts"), ["react-hooks(rules-of-hooks)"]);
});

test("finds an import cycle through a path alias", () => {
  assert.deepEqual(ruleIds("import-cycle/first.ts"), ["import(no-cycle)"]);
});

test("rejects an undefined variable in a JavaScript file", () => {
  assert.deepEqual(ruleIds("undefined-variable.js"), ["eslint(no-undef)"]);
});

test("allows untyped values in a JavaScript file", () => {
  assert.deepEqual(ruleIds("untyped.js"), []);
});
