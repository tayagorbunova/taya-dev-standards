#!/usr/bin/env node
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const SETTLE_MS = 600;

const MAX_TAB_STOPS = 30;

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const TAB_SEEN = "data-check-page-tab-seen";

const AI_SNAPSHOT_ANNOTATION = / \[(?:active|ref=[^\]]*|cursor=[^\]]*)\]/g;

const VERY_LARGE_FONT_SIZES = { standard: 24, fixed: 21 };

const WEB_PROTOCOLS = ["http:", "https:"];

const COMBINATIONS = [
  { name: "320", viewport: { width: 320, height: 800 } },
  { name: "768", viewport: { width: 768, height: 1024 } },
  { name: "1280", viewport: { width: 1280, height: 800 } },
  { name: "zoom-200", viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 },
  { name: "large-text", viewport: { width: 1280, height: 800 }, fontSizes: VERY_LARGE_FONT_SIZES },
  { name: "forced-colours", viewport: { width: 1280, height: 800 }, forcedColors: "active" },
  { name: "reduced-motion", viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" },
];

const TAB_ORDER_COMBINATION = "1280";

const USAGE = "Usage: check-page <page address>, such as http://localhost:5173/settings";

const INSTALL_HINT =
  "check-page needs Playwright and axe-core: run pnpm add -D playwright axe-core, then pnpm exec playwright install --only-shell chromium.";

function isMissingModule(error) {
  return error.code === "ERR_MODULE_NOT_FOUND" || error.code === "MODULE_NOT_FOUND";
}

async function loadTools() {
  try {
    const { chromium } = await import("playwright");
    const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

    return { chromium, axePath };
  } catch (error) {
    if (isMissingModule(error)) {
      console.error(INSTALL_HINT);
      process.exit(1);
    }

    throw error;
  }
}

function pageAddress(argument) {
  if (!argument || !URL.canParse(argument)) {
    return undefined;
  }

  const url = new URL(argument);

  return WEB_PROTOCOLS.includes(url.protocol) ? url : undefined;
}

function reportFolder(url) {
  const name = `${url.pathname}${url.search}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return path.resolve(".checks", name || "index");
}

async function openPage(browser, url, combination) {
  const context = await browser.newContext({
    viewport: combination.viewport,
    deviceScaleFactor: combination.deviceScaleFactor ?? 1,
    forcedColors: combination.forcedColors ?? "none",
    reducedMotion: combination.reducedMotion ?? "no-preference",
  });

  try {
    const page = await context.newPage();

    if (combination.fontSizes) {
      const session = await context.newCDPSession(page);

      await session.send("Page.setFontSizes", { fontSizes: combination.fontSizes });
    }

    const response = await page.goto(url.href, { waitUntil: "networkidle" });

    if (!response?.ok()) {
      throw new Error(`${url.href} answered ${response?.status() ?? "nothing"}`);
    }

    const reached = new URL(page.url()).pathname;

    if (reached !== url.pathname) {
      throw new Error(`${url.href} redirected to ${reached}`);
    }

    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(SETTLE_MS);

    return { context, page };
  } catch (error) {
    await context.close();

    throw error;
  }
}

async function runAxe(page, axePath, combination) {
  await page.addScriptTag({ path: axePath });

  const skippedRules = combination.forcedColors ? ["color-contrast"] : [];

  return page.evaluate(
    ([tags, skipped]) => {
      const summarise = (items) =>
        items.map((item) => ({
          rule: item.id,
          impact: item.impact,
          help: item.help,
          targets: item.nodes.map((node) => node.target.join(" ")),
        }));

      return window.axe
        .run(document, {
          runOnly: { type: "tag", values: tags },
          rules: Object.fromEntries(skipped.map((rule) => [rule, { enabled: false }])),
        })
        .then((results) => ({
          violations: summarise(results.violations),
          incomplete: summarise(results.incomplete),
        }));
    },
    [AXE_TAGS, skippedRules],
  );
}

async function focusedElement(page) {
  let focused;

  for (const frame of page.frames()) {
    const candidate = frame.locator(":focus").last();

    if ((await candidate.count()) > 0) {
      focused = candidate;
    }
  }

  return focused;
}

function markSeen(element, attribute) {
  const seen = element.hasAttribute(attribute);

  element.setAttribute(attribute, "");

  return seen;
}

async function stopName(focused) {
  const [line] = (await focused.ariaSnapshot({ mode: "ai", depth: 0 })).split("\n");

  return line.replace(/^- /, "").replace(AI_SNAPSHOT_ANNOTATION, "").replace(/:$/, "");
}

async function walkTabs(page) {
  const walked = [];
  let wrapAt;

  while (walked.length < MAX_TAB_STOPS) {
    await page.keyboard.press("Tab");

    const focused = await focusedElement(page);

    if (!focused) {
      if (wrapAt !== undefined) {
        break;
      }

      wrapAt = walked.length;
      continue;
    }

    if (await focused.evaluate(markSeen, TAB_SEEN)) {
      break;
    }

    walked.push({ name: await stopName(focused), screenshot: await page.screenshot() });
  }

  const start = wrapAt ?? 0;

  return [...walked.slice(start), ...walked.slice(0, start)];
}

async function saveTabStops(stops, outDir) {
  const saved = stops.map((stop, index) => ({
    name: stop.name,
    file: `tab-${String(index + 1).padStart(2, "0")}.png`,
    screenshot: stop.screenshot,
  }));

  await Promise.all(saved.map((stop) => writeFile(path.join(outDir, stop.file), stop.screenshot)));

  return saved;
}

async function checkCombination(tools, browser, url, combination, outDir) {
  const { context, page } = await openPage(browser, url, combination);

  try {
    const screenshot = `${combination.name}.png`;

    await page.screenshot({ path: path.join(outDir, screenshot), fullPage: true });

    const { violations, incomplete } = await runAxe(page, tools.axePath, combination);

    const scrollsSideways = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );

    const tabStops =
      combination.name === TAB_ORDER_COMBINATION
        ? await saveTabStops(await walkTabs(page), outDir)
        : [];

    return { combination, screenshot, violations, incomplete, scrollsSideways, tabStops };
  } finally {
    await context.close();
  }
}

function axeText(item) {
  return `\`${item.rule}\` (${item.impact ?? "no impact"}) ${item.help}: ${item.targets.join(", ")}`;
}

function resultFindings(result) {
  const findings = [
    ...result.violations.map((item) => ({ text: axeText(item), counted: true })),
    ...result.incomplete.map((item) => ({
      text: `needs review: ${axeText(item)}`,
      counted: false,
    })),
  ];

  if (result.scrollsSideways) {
    findings.push({ text: "the page scrolls sideways", counted: true });
  }

  return findings;
}

function groupFindings(results) {
  const groups = new Map();

  for (const result of results) {
    for (const finding of resultFindings(result)) {
      const group = groups.get(finding.text) ?? { ...finding, combinations: [] };

      group.combinations.push(result.combination.name);
      groups.set(finding.text, group);
    }
  }

  return [...groups.values()];
}

function tabOrderLines(tabStops) {
  if (tabStops.length === 0) {
    return ["Nothing is focusable."];
  }

  const lines = tabStops.map((stop, index) => `${index + 1}. ${stop.name} (${stop.file})`);

  if (tabStops.length === MAX_TAB_STOPS) {
    lines.push(`Stopped after ${MAX_TAB_STOPS} stops.`);
  }

  return lines;
}

function report(url, results, findings) {
  const rows = results.map(
    (result) =>
      `| ${result.combination.name} | ${result.violations.length} | ${result.incomplete.length} | ${result.scrollsSideways ? "yes" : "no"} | ${result.screenshot} |`,
  );

  const findingLines = findings.map(
    (finding) => `- **${finding.combinations.join(", ")}**: ${finding.text}`,
  );

  const tabStops = results.flatMap((result) => result.tabStops);

  return [
    `# Check: ${url.href}`,
    "",
    "In forced-colours, contrast isn't scanned, because axe reads the page's own colours. Judge it from the screenshot.",
    "",
    "| Combination | axe findings | axe needs review | Scrolls sideways | Screenshot |",
    "| --- | --- | --- | --- | --- |",
    ...rows,
    "",
    "Findings:",
    "",
    ...(findingLines.length > 0 ? findingLines : ["- None"]),
    "",
    `Tab order at ${TAB_ORDER_COMBINATION}:`,
    "",
    ...tabOrderLines(tabStops),
    "",
  ].join("\n");
}

async function main() {
  const url = pageAddress(process.argv[2]);

  if (!url) {
    console.error(USAGE);
    process.exit(1);
  }

  const tools = await loadTools();
  const outDir = reportFolder(url);

  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const browser = await tools.chromium.launch();
  const results = [];

  try {
    for (const combination of COMBINATIONS) {
      results.push(await checkCombination(tools, browser, url, combination, outDir));
    }
  } finally {
    await browser.close();
  }

  const findings = groupFindings(results);
  const findingCount = findings.filter((finding) => finding.counted).length;
  const reportPath = path.join(outDir, "report.md");

  await writeFile(reportPath, report(url, results, findings));

  console.log(`Findings: ${findingCount}. Report: ${reportPath}`);
}

try {
  await main();
} catch (error) {
  console.error(`Check failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
