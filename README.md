# basic-web-crawler-CLI

A minimal Node.js command-line web crawler that performs a breadth-first crawl and prints a deduplicated list of discovered internal links up to a chosen depth.

> Part of my vibe coding in public experiments.

---

## Features (MVP)

- Breadth-first search (BFS) crawling
- Deduplicated URL discovery
- Configurable depth and max pages
- Same-host restriction (default: true)
- Optional crawl delay
- Text or JSON output
- Graceful error handling (non-200 responses logged, crawler continues)

---

## Requirements

- Node.js 18+ (uses built-in `fetch`)

Check your version:

```bash
node -v
```

---

## Installation

Clone the repository:

```bash
git clone https://github.com/beiremb/basic-web-crawler-CLI.git
cd basic-web-crawler-CLI
npm install
```

(No external dependencies in this MVP.)

---

## Usage

```bash
node cli.js <startUrl> [flags]
```

### Flags

| Flag | Description | Default |
|------|------------|---------|
| `--depth <number>` | Maximum crawl depth | `2` |
| `--maxPages <number>` | Maximum pages to fetch | `200` |
| `--sameHostOnly <true\|false>` | Restrict to same host | `true` |
| `--delayMs <number>` | Delay between requests (ms) | `0` |
| `--output <text\|json>` | Output format | `text` |
| `--help` | Show help message | — |

---

## Examples

Crawl default depth (2):

```bash
node cli.js https://example.com
```

Depth 3, max 50 pages:

```bash
node cli.js https://example.com --depth 3 --maxPages 50
```

JSON output:

```bash
node cli.js https://example.com --output json
```

Save URLs to file:

```bash
node cli.js https://example.com > urls.txt
```

---

## JSON Output Structure

```json
{
  "startUrl": "https://example.com",
  "depth": 2,
  "maxPages": 200,
  "sameHostOnly": true,
  "delayMs": 0,
  "pagesCrawled": 10,
  "uniqueUrlsFound": 23,
  "urls": ["..."],
  "errors": [
    {
      "url": "...",
      "status": 404,
      "message": "HTTP 404"
    }
  ]
}
```

---

## Limitations (Intentional MVP Scope)

- No robots.txt parsing
- No concurrency (single-request crawling)
- No retry/backoff logic
- Regex-based HTML parsing (not a full HTML parser)
- No JS-rendered page crawling (no headless browser)
- No sitemap generation
- No database persistence

---

## Project Structure

```
basic-web-crawler-CLI/
  package.json
  cli.js
  crawler.js
  url_utils.js
  README.md
```

---

## License

MIT License

Copyright (c) 2026 Beirem Ben Barrah

See the `LICENSE` file for full license text.
