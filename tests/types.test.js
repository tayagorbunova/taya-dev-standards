import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";

const OXLINT = path.join(import.meta.dirname, "..", "node_modules", ".bin", "oxlint");

const SAMPLE_PROJECT = path.join(import.meta.dirname, "sample-project");

function typeCheck(file) {
  const result = spawnSync(OXLINT, ["--type-check", "--format", "json", file], {
    cwd: SAMPLE_PROJECT,
    encoding: "utf8",
  });

  return JSON.parse(result.stdout).diagnostics.map((diagnostic) => diagnostic.code);
}

test("types each shared config, so a strict project needs no declaration of its own", () => {
  assert.deepEqual(typeCheck("config-imports.ts"), []);
});
