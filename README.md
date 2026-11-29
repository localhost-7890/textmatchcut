# MatchCutLab — Free Browser-Based Text Match Cut Video Generator

A fast, 100% client-side editorial **Text Match Cut** video generator built on Cloudflare Workers + Hono SSR + HTML5 Canvas 2D + WebCodecs (`mp4-muxer`) + Web Audio API.

## Features
- **Zero LLM / Zero Server Uploads**: Generates multilingual newspaper & editorial layouts locally in the browser.
- **Optical-Center Highlight Anchor**: Click any word in your phrase to lock the highlighter stroke dead-center across rapid cuts.
- **Frame-Accurate Export**: Deterministic frame-by-frame MP4 (H.264 + AAC) via WebCodecs (`mp4-muxer`) with WebM (VP9/VP8) fallback—up to **4K at 60 fps**, zero watermark, zero signup, zero ad wall.
- **Procedural Sound Effects**: Synthesized Web Audio cut effects (`Paper shuffle`, `Camera shutter`, `Film advance`, `Typewriter key`, `Flash pop`).
- **SEO-First Architecture**: 100% SSR HTML on Cloudflare Workers, strict `H1 → H2 → H3` hierarchy, JSON-LD (`WebApplication`, `HowTo`, `FAQPage`), dynamic `sitemap.xml` & `robots.txt`, CSS-protected repeated CTA text, and focused workflow pages.

## Development & Deployment

```bash
npm install
npm run dev      # Build client bundle + start local Cloudflare Worker dev server
npm run build    # Production build
npm run deploy   # Build + deploy to Cloudflare Worker (textmatchcut.uesd.io)
```
