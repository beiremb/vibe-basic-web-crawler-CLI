import { extractLinksFromHtml, normalizeUrl, sleep, isSameHost } from "./url_utils.js";

async function fetchHtml(url) {
  const res = await fetch(url, {
    method: "GET",
    headers: {
      "user-agent": "basic-web-crawler/1.0 (+local)"
    }
  });

  const ct = res.headers.get("content-type") || "";
  const status = res.status;

  // Only attempt to parse HTML if it's HTML-ish
  if (!res.ok) {
    return { ok: false, status, contentType: ct, html: null };
  }
  if (!ct.toLowerCase().includes("text/html")) {
    // Treat as non-error but not crawlable for link extraction
    return { ok: true, status, contentType: ct, html: "" };
  }

  const html = await res.text();
  return { ok: true, status, contentType: ct, html };
}

export async function crawl(startUrlRaw, opts) {
  const { depth, maxPages, sameHostOnly, delayMs } = opts;

  const errors = [];
  const visited = new Set();
  const results = [];

  const startNorm = normalizeUrl(startUrlRaw, startUrlRaw);
  if (!startNorm) {
    throw new Error("Invalid start URL.");
  }

  const startHost = new URL(startNorm).host;

  const queue = [{ url: startNorm, depth: 0 }];
  visited.add(startNorm);
  results.push(startNorm);

  let pagesCrawled = 0;

  while (queue.length > 0) {
    if (pagesCrawled >= maxPages) break;

    const { url, depth: d } = queue.shift();
    if (d > depth) continue;

    if (delayMs > 0 && pagesCrawled > 0) {
      await sleep(delayMs);
    }

    let fetched;
    try {
      fetched = await fetchHtml(url);
    } catch (err) {
      errors.push({ url, message: err?.message || String(err) });
      pagesCrawled += 1;
      continue;
    }

    pagesCrawled += 1;

    if (!fetched.ok) {
      errors.push({ url, status: fetched.status, message: `HTTP ${fetched.status}` });
      continue;
    }

    if (!fetched.html) {
      // non-html or empty; nothing to extract
      continue;
    }

    const links = extractLinksFromHtml(fetched.html, url);

    for (const link of links) {
      if (!link) continue;

      if (sameHostOnly && !isSameHost(link, startHost)) continue;

      if (!visited.has(link)) {
        visited.add(link);
        results.push(link);

        if (d + 1 <= depth) {
          queue.push({ url: link, depth: d + 1 });
        }
      }
    }
  }

  return {
    startUrl: startNorm,
    depth,
    maxPages,
    sameHostOnly,
    delayMs,
    pagesCrawled,
    uniqueUrlsFound: results.length,
    urls: results,
    errors
  };
}
