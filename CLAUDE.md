# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Local Development

No build step required. Serve the repo root with any static file server:

```bash
# Python
python -m http.server 8000

# Node.js
npx http-server
```

Open http://localhost:8000. The site **must** be served (not opened as `file://`) because `utils.js` uses `fetch()` to load header/footer components.

## Deploy

Push to `master`. GitHub Pages auto-deploys to https://ferez96.com within 1-2 minutes.

## Architecture

Plain HTML/CSS/JS site with no build tooling, no frameworks, no package manager.

**Component injection:** `utils.js:initPage()` fetches `/components/header.html` and `/components/footer.html` and injects them into `#header` / `#footer` `<div>`s on every page. Theme init and active nav-link highlighting run after injection completes.

**Theme system:** Three states (`light` / `dark` / `auto`), cycled by the toggle button in the header. State stored in `localStorage`. `auto` follows `prefers-color-scheme`. Applied via `data-bs-theme` on `<html>`.

**Blog loading:** `blog-loader.js` fetches the RSS feed at `https://ferez96.com/blog/index.xml` (external repo: https://github.com/ferez96/blog), parses up to 3 articles, and injects cards into `#blog-articles` on the homepage. Silently falls back to empty section on failure.

**Pages**

| File | Route |
|------|-------|
| `index.html` | `/` (homepage) |

**CSS:** `assets/css/main.css` is the single stylesheet. Bootstrap 5 (CDN) plus Bootstrap Icons (CDN) provide the base. Custom classes: `.hero`, `.section-header`, `.card-meta`, `.chip`, `.timeline-item`, `.badge-primary`, `.badge-secondary`.

**Caching:** Cloudflare lets browsers keep CSS and JS for 4 hours, but HTML for only 10 minutes. When you change a file in `assets/`, bump its `?v=` in `index.html`, or returning visitors get the new page with the old styles.
