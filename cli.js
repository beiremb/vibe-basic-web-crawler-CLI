#!/usr/bin/env node
import { crawl } from "./crawler.js";

function printHelp() {
  const msg = `
Usage:
  node cli.js <startUrl> [flags]

Flags:
  --depth <number>         Max crawl depth (default 2)
  --maxPages <number>      Max pages to fetch (default 200)
  --sameHostOnly <bool>    Only crawl same host (default true)
  --delayMs <number>       Delay between requests in ms (default 0)
  --output <text|json>     Output format (default text)
  --help                   Show help

Examples:
  node cli.js https://example.com
  node cli.js https://example.com --depth 3 --maxPages 50
  node cli.js https://example.com --output json
`.trim();
  console.log(msg);
}

function getArgValue(args, name) {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  const v = args[idx + 1];
  if (!v || v.startsWith("--")) return "";
  return v;
}

function parseBool(v, defaultValue) {
  if (v === undefined) return defaultValue;
  const s = String(v).toLowerCase();
  if (s === "true" || s === "1" || s === "yes") return true;
  if (s === "false" || s === "0" || s === "no") return false;
  return defaultValue;
}

function parseIntOrDefault(v, defaultValue) {
  if (v === undefined) return defaultValue;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : defaultValue;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }

  const startUrl = args[0];
  if (!startUrl || startUrl.startsWith("--")) {
    printHelp();
    process.exit(1);
  }

  const depth = parseIntOrDefault(getArgValue(args, "--depth"), 2);
  const maxPages = parseIntOrDefault(getArgValue(args, "--maxPages"), 200);
  const sameHostOnly = parseBool(getArgValue(args, "--sameHostOnly"), true);
  const delayMs = parseIntOrDefault(getArgValue(args, "--delayMs"), 0);
  const output = (getArgValue(args, "--output") || "text").toLowerCase();

  if (!Number.isFinite(depth) || depth < 0) {
    console.error("Invalid --depth. Must be an integer >= 0.");
    process.exit(1);
  }
  if (!Number.isFinite(maxPages) || maxPages < 1) {
    console.error("Invalid --maxPages. Must be an integer >= 1.");
    process.exit(1);
  }
  if (!Number.isFinite(delayMs) || delayMs < 0) {
    console.error("Invalid --delayMs. Must be an integer >= 0.");
    process.exit(1);
  }
  if (output !== "text" && output !== "json") {
    console.error("Invalid --output. Must be 'text' or 'json'.");
    process.exit(1);
  }

  const result = await crawl(startUrl, { depth, maxPages, sameHostOnly, delayMs });

  if (output === "json") {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  // text output: URLs only on stdout (easy to pipe), summary on stderr
  for (const u of result.urls) console.log(u);

  const summary = [
    `startUrl: ${result.startUrl}`,
    `depth: ${result.depth}`,
    `maxPages: ${result.maxPages}`,
    `sameHostOnly: ${result.sameHostOnly}`,
    `delayMs: ${result.delayMs}`,
    `pagesCrawled: ${result.pagesCrawled}`,
    `uniqueUrlsFound: ${result.uniqueUrlsFound}`,
    `errors: ${result.errors.length}`
  ].join(" | ");

  console.error(summary);

  if (result.errors.length) {
    for (const e of result.errors.slice(0, 10)) {
      console.error(`ERR: ${e.url} | ${e.status ?? "NA"} | ${e.message}`);
    }
    if (result.errors.length > 10) {
      console.error(`... ${result.errors.length - 10} more errors`);
    }
  }
}

main().catch((err) => {
  console.error("Fatal error:", err?.message || String(err));
  process.exit(1);
});
