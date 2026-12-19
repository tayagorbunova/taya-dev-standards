import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

const CHECK_PAGE = path.join(import.meta.dirname, "..", "bin", "check-page.js");

const run = promisify(execFile);

async function checkPage(body, { options = [], folder = "sample" } = {}) {
  const server = createServer((request, response) => {
    response.setHeader("Content-Type", "text/html");
    response.end(
      `<!doctype html><html lang="en"><head><title>Sample</title></head><body><main>${body}</main></body></html>`,
    );
  });

  await new Promise((resolve) => server.listen(0, resolve));

  const project = await mkdtemp(path.join(tmpdir(), "check-page-"));

  try {
    await run(
      process.execPath,
      [CHECK_PAGE, `http://localhost:${server.address().port}/sample`, ...options],
      { cwd: project },
    );

    return await readFile(path.join(project, ".checks", folder, "report.md"), "utf8");
  } finally {
    server.close();
    await rm(project, { recursive: true, force: true });
  }
}

test("reports a page that scrolls sideways at 320 px", async () => {
  const report = await checkPage('<div style="width: 400px">Wide content</div>');

  assert.match(report, /^- \*\*320\*\*: the page scrolls sideways$/m);
});

test("reports an image without alt text once, with every screen size it appears at", async () => {
  const report = await checkPage(
    "<img src=\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10'/>\">",
  );

  assert.match(
    report,
    /^- \*\*320, 768, 1280, zoom-200, large-text, forced-colours, reduced-motion\*\*: `image-alt` \(critical\)/m,
  );
});

test("lists each tab stop by its accessible name, inside iframes and web components too", async () => {
  const report = await checkPage(`
    <a href="/docs">Docs</a>
    <iframe title="Form" srcdoc="<button>Send</button>"></iframe>
    <form-actions></form-actions>
    <script>
      customElements.define("form-actions", class extends HTMLElement {
        connectedCallback() {
          this.attachShadow({ mode: "open" }).innerHTML = "<button>Save</button><button>Cancel</button>";
        }
      });
    </script>
  `);

  assert.match(report, /^1\. link "Docs" \(tab-01\.png\)$/m);
  assert.match(report, /^2\. button "Send" \(tab-02\.png\)$/m);
  assert.match(report, /^3\. button "Save" \(tab-03\.png\)$/m);
  assert.match(report, /^4\. button "Cancel" \(tab-04\.png\)$/m);
});

test("lists the tab order from the top when a field has focus on load", async () => {
  const report = await checkPage(
    '<a href="/docs">Docs</a><input aria-label="Search" autofocus><button>Save</button>',
  );

  assert.match(report, /^1\. link "Docs" \(tab-01\.png\)$/m);
  assert.match(report, /^2\. textbox "Search" \(tab-02\.png\)$/m);
  assert.match(report, /^3\. button "Save" \(tab-03\.png\)$/m);
});

test("checks a page that keeps polling the server", async () => {
  const report = await checkPage(
    '<p>Live</p><script>setInterval(() => fetch("/status"), 200);</script>',
  );

  assert.match(report, /^Findings:\n\n- None$/m);
});

test("checks the dark colour scheme with --color-scheme dark, in a report of its own", async () => {
  const body =
    "<style>@media (prefers-color-scheme: dark) { p { color: #333; background: #000; } }</style><p>Hard to read in dark mode</p>";

  const lightReport = await checkPage(body);
  const darkReport = await checkPage(body, {
    options: ["--color-scheme", "dark"],
    folder: "sample-dark",
  });

  assert.match(lightReport, /^Findings:\n\n- None$/m);
  assert.match(darkReport, /`color-contrast` \(serious\)/);
});
