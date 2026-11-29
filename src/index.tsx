import { Hono } from "hono";
import { HomePage } from "./pages/home.tsx";
import { InnerToolPage, LegalPage } from "./pages/inner.tsx";

const app = new Hono();

function getOrigin(urlStr: string): string {
	const u = new URL(urlStr);
	return `${u.protocol}//${u.host}`;
}

app.get("/", (c) => {
	const origin = getOrigin(c.req.url);
	return c.html(
		<>
			{"<!DOCTYPE html>"}
			<HomePage origin={origin} />
		</>,
	);
});

for (const routePath of [
	"/text-match-cut-generator",
	"/match-cut-edit",
	"/match-cut-transition",
]) {
	app.get(routePath, (c) => {
		const origin = getOrigin(c.req.url);
		return c.html(
			<>
				{"<!DOCTYPE html>"}
				<InnerToolPage path={routePath} origin={origin} />
			</>,
		);
	});
}

for (const slug of ["about", "privacy", "terms"] as const) {
	app.get(`/${slug}`, (c) => {
		const origin = getOrigin(c.req.url);
		return c.html(
			<>
				{"<!DOCTYPE html>"}
				<LegalPage slug={slug} origin={origin} />
			</>,
		);
	});
}

app.get("/robots.txt", (c) => {
	const origin = getOrigin(c.req.url);
	return c.text(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get("/sitemap.xml", (c) => {
	const origin = getOrigin(c.req.url);
	const today = "2026-11-29";
	const urls = [
		{ loc: "/", prio: "1.0" },
		{ loc: "/text-match-cut-generator", prio: "0.9" },
		{ loc: "/match-cut-edit", prio: "0.9" },
		{ loc: "/match-cut-transition", prio: "0.9" },
		{ loc: "/about", prio: "0.4" },
		{ loc: "/privacy", prio: "0.3" },
		{ loc: "/terms", prio: "0.3" },
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(u) => `  <url>
    <loc>${origin}${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <priority>${u.prio}</priority>
  </url>`,
	)
	.join("\n")}
</urlset>`;
	return c.body(xml, 200, { "Content-Type": "application/xml; charset=utf-8" });
});

app.get("/og-image.svg", (c) => {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FAF8F4"/>
  <rect x="64" y="64" width="1072" height="502" rx="28" fill="#FFFFFF" stroke="#E5DFD3" stroke-width="3"/>
  <rect x="128" y="255" width="540" height="92" rx="12" fill="#FFE548" transform="rotate(-1.2 398 301)"/>
  <text x="128" y="210" font-family="Georgia, serif" font-size="36" fill="#575249">MatchCutLab · 100% Browser-Side</text>
  <text x="142" y="324" font-family="Georgia, serif" font-weight="700" font-size="78" fill="#141311">Text Match Cut</text>
  <text x="128" y="420" font-family="-apple-system, sans-serif" font-size="32" fill="#575249">Free Online Video Generator · 4K 60fps MP4 · No Watermark</text>
</svg>`;
	return c.body(svg, 200, {
		"Content-Type": "image/svg+xml; charset=utf-8",
		"Cache-Control": "public, max-age=86400",
	});
});

export default {
	fetch(request: Request, env: unknown, ctx: ExecutionContext) {
		return app.fetch(request, env, ctx);
	},
};
