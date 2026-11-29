import { Hono } from "hono";
import { raw } from "hono/html";
import { HomePage } from "./pages/home.tsx";
import { InnerToolPage, LegalPage, NotFoundPage } from "./pages/inner.tsx";
import { TemplatesPage } from "./pages/templates.tsx";

const app = new Hono();

/**
 * Only allow search-engine indexing on the official production domain(s).
 * Staging subdomains (e.g., textmatchcut.uesd.io, *.workers.dev) automatically emit
 * X-Robots-Tag: noindex, nofollow to avoid duplicate-content conflicts when launching .com.
 * Add "textmatchcut.uesd.io" here only if you explicitly decide to index the staging subdomain.
 */
const INDEXABLE_HOSTS = new Set(["textmatchlab.com", "www.textmatchlab.com"]);

function getRequestContext(urlStr: string): {
	origin: string;
	indexable: boolean;
} {
	const u = new URL(urlStr);
	const host = u.hostname.toLowerCase();
	const indexable = INDEXABLE_HOSTS.has(host);
	const canonicalHost =
		host === "www.textmatchlab.com" ? "textmatchlab.com" : u.host;
	return {
		origin: `${u.protocol}//${canonicalHost}`,
		indexable,
	};
}

// Global middleware: trailing-slash 301 normalization + security & indexing headers
app.use("*", async (c, next) => {
	const url = new URL(c.req.url);

	// 301 normalize www -> apex on production domain
	if (url.hostname.toLowerCase() === "www.textmatchlab.com") {
		url.hostname = "textmatchlab.com";
		return c.redirect(url.toString(), 301);
	}

	// Single-hop 301 for legacy generator route (with or without trailing slash)
	if (
		url.pathname === "/text-match-cut-generator" ||
		url.pathname === "/text-match-cut-generator/"
	) {
		return c.redirect("/", 301);
	}

	// 301 strip trailing slash on non-root paths
	if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
		url.pathname = url.pathname.replace(/\/+$/, "");
		return c.redirect(url.toString(), 301);
	}

	await next();

	const { indexable } = getRequestContext(c.req.url);
	c.header("X-Content-Type-Options", "nosniff");
	c.header("X-Frame-Options", "DENY");
	c.header("Referrer-Policy", "strict-origin-when-cross-origin");
	c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
	if (!indexable) {
		c.header("X-Robots-Tag", "noindex, nofollow, noarchive");
	}
});

// Merge /text-match-cut-generator -> / via 301 to eliminate keyword cannibalization
app.get("/text-match-cut-generator", (c) => c.redirect("/", 301));

app.get("/", (c) => {
	const { origin, indexable } = getRequestContext(c.req.url);
	c.header("Cache-Control", "public, max-age=300, s-maxage=3600");
	return c.html(
		<>
			{raw("<!DOCTYPE html>")}
			<HomePage origin={origin} indexable={indexable} />
		</>,
	);
});

for (const routePath of [
	"/match-cut-edit",
	"/match-cut-transition",
	"/newspaper-highlight-effect",
]) {
	app.get(routePath, (c) => {
		const { origin, indexable } = getRequestContext(c.req.url);
		c.header("Cache-Control", "public, max-age=300, s-maxage=3600");
		return c.html(
			<>
				{raw("<!DOCTYPE html>")}
				<InnerToolPage path={routePath} origin={origin} indexable={indexable} />
			</>,
		);
	});
}

app.get("/templates", (c) => {
	const { origin, indexable } = getRequestContext(c.req.url);
	c.header("Cache-Control", "public, max-age=300, s-maxage=3600");
	return c.html(
		<>
			{raw("<!DOCTYPE html>")}
			<TemplatesPage origin={origin} indexable={indexable} />
		</>,
	);
});

for (const slug of ["about", "contact", "privacy", "terms"] as const) {
	app.get(`/${slug}`, (c) => {
		const { origin, indexable } = getRequestContext(c.req.url);
		c.header("Cache-Control", "public, max-age=600, s-maxage=3600");
		return c.html(
			<>
				{raw("<!DOCTYPE html>")}
				<LegalPage slug={slug} origin={origin} indexable={indexable} />
			</>,
		);
	});
}

app.get("/robots.txt", (c) => {
	const { origin, indexable } = getRequestContext(c.req.url);
	c.header("Cache-Control", "public, max-age=3600");
	if (!indexable) {
		// Keep Allow: / so crawlers can read X-Robots-Tag: noindex, but omit Sitemap on staging!
		return c.text("User-agent: *\nAllow: /\n");
	}
	return c.text(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get("/sitemap.xml", (c) => {
	const { origin, indexable } = getRequestContext(c.req.url);
	if (!indexable) {
		return c.text("Sitemap disabled on staging host", 404);
	}
	const lastmod = "2026-11-29";
	const urls = [
		{ loc: "/", prio: "1.0" },
		{ loc: "/match-cut-edit", prio: "0.9" },
		{ loc: "/match-cut-transition", prio: "0.9" },
		{ loc: "/newspaper-highlight-effect", prio: "0.9" },
		{ loc: "/templates", prio: "0.8" },
		{ loc: "/about", prio: "0.4" },
		{ loc: "/contact", prio: "0.4" },
		{ loc: "/privacy", prio: "0.3" },
		{ loc: "/terms", prio: "0.3" },
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(u) => `  <url>
    <loc>${origin}${u.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${u.prio}</priority>
  </url>`,
	)
	.join("\n")}
</urlset>`;
	return c.body(xml, 200, {
		"Content-Type": "application/xml; charset=utf-8",
		"Cache-Control": "public, max-age=3600",
	});
});

app.notFound((c) => {
	const { origin } = getRequestContext(c.req.url);
	c.header("X-Robots-Tag", "noindex, nofollow");
	return c.html(
		<>
			{raw("<!DOCTYPE html>")}
			<NotFoundPage origin={origin} />
		</>,
		404,
	);
});

export default {
	fetch(request: Request, env: unknown, ctx: ExecutionContext) {
		return app.fetch(request, env, ctx);
	},
};
