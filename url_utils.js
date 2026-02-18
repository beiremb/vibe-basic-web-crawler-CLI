export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export function isIgnorableScheme(href) {
  const s = href.trim().toLowerCase();
  return s.startsWith("mailto:") || s.startsWith("tel:") || s.startsWith("javascript:");
}

export function normalizeUrl(href, baseUrl) {
  if (!href) return null;
  const raw = String(href).trim();
  if (!raw) return null;
  if (isIgnorableScheme(raw)) return null;

  let u;
  try {
    u = new URL(raw, baseUrl);
  } catch {
    return null;
  }

  // Only http(s)
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;

  // Remove fragment
  u.hash = "";

  // Normalize trailing slash: remove unless it's the root "/"
  if (u.pathname.length > 1 && u.pathname.endsWith("/")) {
    u.pathname = u.pathname.slice(0, -1);
  }

  // Optional: could also normalize default ports, but keep minimal.

  return u.toString();
}

export function isSameHost(url, host) {
  try {
    const u = new URL(url);
    return u.host === host;
  } catch {
    return false;
  }
}

export function extractLinksFromHtml(html, baseUrl) {
  // Minimal regex-based extractor (good enough for MVP; not a full HTML parser)
  // Matches href="..." or href='...' or href=...
  const links = [];
  const re = /<a\s+[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>/gi;

  let m;
  while ((m = re.exec(html)) !== null) {
    const href = m[1] || m[2] || m[3] || "";
    const norm = normalizeUrl(href, baseUrl);
    if (norm) links.push(norm);
  }

  return links;
}
