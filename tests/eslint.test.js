import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { ESLint } from "eslint";

const eslint = new ESLint({ cwd: path.join(import.meta.dirname, "sample-project") });

async function ruleIds(file) {
  const [result] = await eslint.lintFiles([file]);

  return result.messages.map((message) => message.ruleId);
}

test("rejects a code comment", async () => {
  assert.deepEqual(await ruleIds("comment.ts"), ["standards/no-comments"]);
});

test("allows tool directives such as eslint-disable with a reason", async () => {
  assert.deepEqual(await ruleIds("tool-directives.ts"), []);
});
