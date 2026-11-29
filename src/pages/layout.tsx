import type { Child } from "hono/jsx";

export const ASSET_VER = "20261129v4";
export const BRAND_NAME = "TextMatchLab";

export interface PageMeta {
	title: string;
	description: string;
	path: string;
	origin: string;
	indexable: boolean;
	activeNav?: string;
	jsonLd?: Record<string, unknown>[];
	includeAppJs?: boolean;
}

export function PageLayout({
	meta,
	children,
}: {
	meta: PageMeta;
	children: Child;
}) {
	const canonical = `${meta.origin}${meta.path === "/" ? "/" : meta.path}`;
	const ogImage = `${meta.origin}/og-image.jpg`;
	const robotsContent = meta.indexable
		? "index, follow, max-image-preview:large, max-snippet:-1"
		: "noindex, nofollow, noarchive";
	const faqHref = meta.includeAppJs === false ? "/#faq" : "#faq";

	const websiteSchema = {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: BRAND_NAME,
		url: `${meta.origin}/`,
	};

	const allSchemas = [websiteSchema, ...(meta.jsonLd ?? [])];

	return (
		<html lang="en">
			<head>
				<meta charset="utf-8" />
				<meta
					name="viewport"
					content="width=device-width, initial-scale=1.0"
				/>
				<title>{meta.title}</title>
				<meta name="description" content={meta.description} />
				<meta name="robots" content={robotsContent} />
				<link rel="canonical" href={canonical} />
				<link rel="icon" href="/favicon.ico" sizes="32x32" />
				<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
				<link rel="apple-touch-icon" href="/apple-touch-icon.png" />

				<meta property="og:type" content="website" />
				<meta property="og:site_name" content={BRAND_NAME} />
				<meta property="og:title" content={meta.title} />
				<meta property="og:description" content={meta.description} />
				<meta property="og:url" content={canonical} />
				<meta property="og:image" content={ogImage} />
				<meta property="og:image:type" content="image/jpeg" />
				<meta property="og:image:width" content="1200" />
				<meta property="og:image:height" content="630" />
				<meta
					property="og:image:alt"
					content="TextMatchLab free browser-based text match cut video generator"
				/>

				<meta name="twitter:card" content="summary_large_image" />
				<meta name="twitter:title" content={meta.title} />
				<meta name="twitter:description" content={meta.description} />
				<meta name="twitter:image" content={ogImage} />

				<link rel="stylesheet" href={`/styles.css?v=${ASSET_VER}`} />
				{allSchemas.map((schema, i) => (
					<script
						key={i}
						type="application/ld+json"
						dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
					/>
				))}
			</head>
			<body>
				<header class="site-header">
					<div class="container header-inner">
						<a href="/" class="brand" aria-label={`${BRAND_NAME} Home`}>
							<span class="brand-mark" aria-hidden="true">
								TM
							</span>
							<span>{BRAND_NAME}</span>
						</a>
						<nav class="site-nav" aria-label="Primary navigation">
							<a
								href="/"
								class={meta.activeNav === "home" ? "active" : ""}
							>
								Text Match Cut
							</a>
							<a
								href="/match-cut-edit"
								class={meta.activeNav === "edit" ? "active" : ""}
							>
								Match Cut Edit
							</a>
							<a
								href="/match-cut-transition"
								class={meta.activeNav === "transition" ? "active" : ""}
							>
								Match Cut Transition
							</a>
							<a
								href="/newspaper-highlight-effect"
								class={meta.activeNav === "newspaper" ? "active" : ""}
							>
								Newspaper Highlight
							</a>
							<a
								href="/templates"
								class={meta.activeNav === "templates" ? "active" : ""}
							>
								Templates
							</a>
							<a href={faqHref} class="nav-pill">
								FAQ
							</a>
						</nav>
					</div>
				</header>

				<main id="main-content">{children}</main>

				<footer class="site-footer">
					<div class="container">
						<div class="footer-grid">
							<div class="footer-col">
								<a href="/" class="brand">
									<span class="brand-mark" aria-hidden="true">
										TM
									</span>
									<span>{BRAND_NAME}</span>
								</a>
								<p>
									Browser-based editorial text match cut studio for short-form
									creators and documentary editors. Runs locally on your device
									with zero uploads, zero signup, and zero watermark.
								</p>
							</div>
							<div class="footer-col">
								<p class="footer-heading">Tools</p>
								<ul class="footer-links">
									<li>
										<a href="/">Text Match Cut</a>
									</li>
									<li>
										<a href="/match-cut-edit">Match Cut Edit</a>
									</li>
									<li>
										<a href="/match-cut-transition">Match Cut Transition</a>
									</li>
									<li>
										<a href="/newspaper-highlight-effect">
											Newspaper Highlight Effect
										</a>
									</li>
									<li>
										<a href="/templates">Templates Gallery</a>
									</li>
								</ul>
							</div>
							<div class="footer-col">
								<p class="footer-heading">Info</p>
								<ul class="footer-links">
									<li>
										<a href="/about">About {BRAND_NAME}</a>
									</li>
									<li>
										<a href="/contact">Contact</a>
									</li>
									<li>
										<a href="/privacy">Privacy Policy</a>
									</li>
									<li>
										<a href="/terms">Terms of Use</a>
									</li>
								</ul>
							</div>
						</div>
						<div class="footer-bottom">
							<span>
								© 2026 {BRAND_NAME} · 100% Client-Side Video Rendering
							</span>
							<span>Built for TikTok, Reels, YouTube Shorts &amp; CapCut</span>
						</div>
					</div>
				</footer>

				{meta.includeAppJs !== false && (
					<script src={`/app.js?v=${ASSET_VER}`} defer></script>
				)}
			</body>
		</html>
	);
}
