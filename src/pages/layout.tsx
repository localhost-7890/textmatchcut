import type { Child } from "hono/jsx";

export interface PageMeta {
	title: string;
	description: string;
	path: string;
	origin: string;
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
	const ogImage = `${meta.origin}/og-image.svg`;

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
				<meta
					name="robots"
					content="index, follow, max-image-preview:large, max-snippet:-1"
				/>
				<link rel="canonical" href={canonical} />
				<link rel="icon" type="image/svg+xml" href="/favicon.svg" />

				<meta property="og:type" content="website" />
				<meta property="og:site_name" content="MatchCutLab" />
				<meta property="og:title" content={meta.title} />
				<meta property="og:description" content={meta.description} />
				<meta property="og:url" content={canonical} />
				<meta property="og:image" content={ogImage} />

				<meta name="twitter:card" content="summary_large_image" />
				<meta name="twitter:title" content={meta.title} />
				<meta name="twitter:description" content={meta.description} />
				<meta name="twitter:image" content={ogImage} />

				<link rel="stylesheet" href="/styles.css" />
				{meta.jsonLd?.map((schema, i) => (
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
						<a href="/" class="brand" aria-label="Text Match Cut Home">
							<span class="brand-mark" aria-hidden="true">
								MC
							</span>
							<span>MatchCutLab</span>
						</a>
						<nav class="site-nav" aria-label="Primary navigation">
							<a
								href="/"
								class={meta.activeNav === "home" ? "active" : ""}
							>
								Text Match Cut
							</a>
							<a
								href="/text-match-cut-generator"
								class={meta.activeNav === "generator" ? "active" : ""}
							>
								Generator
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
								Transition
							</a>
							<a href="/#faq" class="nav-pill">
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
										MC
									</span>
									<span>MatchCutLab</span>
								</a>
								<p>
									Browser-based editorial text match cut maker for short-form
									creators and documentary editors. Runs locally in your
									browser with zero uploads, zero signup, and zero watermark.
								</p>
							</div>
							<div class="footer-col">
								<p class="footer-heading">Tools</p>
								<ul class="footer-links">
									<li>
										<a href="/">Text Match Cut Online</a>
									</li>
									<li>
										<a href="/text-match-cut-generator">
											Text Match Cut Generator
										</a>
									</li>
									<li>
										<a href="/match-cut-edit">Match Cut Edit Studio</a>
									</li>
									<li>
										<a href="/match-cut-transition">
											Match Cut Transition Maker
										</a>
									</li>
								</ul>
							</div>
							<div class="footer-col">
								<p class="footer-heading">Info</p>
								<ul class="footer-links">
									<li>
										<a href="/about">About MatchCutLab</a>
									</li>
									<li>
										<a href="/privacy">Privacy Policy</a>
									</li>
									<li>
										<a href="/terms">Terms of Use</a>
									</li>
									<li>
										<a href="/sitemap.xml">Sitemap</a>
									</li>
								</ul>
							</div>
						</div>
						<div class="footer-bottom">
							<span>
								© 2026 MatchCutLab · 100% Client-Side Video Rendering
							</span>
							<span>Built for TikTok, Reels, YouTube Shorts &amp; CapCut</span>
						</div>
					</div>
				</footer>

				{meta.includeAppJs !== false && (
					<script src="/app.js" defer></script>
				)}
			</body>
		</html>
	);
}
