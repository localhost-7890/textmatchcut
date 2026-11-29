import type { Child } from "hono/jsx";

export const ASSET_VER = "20261129v12";
export const BRAND_NAME = "TextMatchLab";

function BrandMark() {
	return (
		<svg
			class="brand-mark-svg"
			viewBox="0 0 64 64"
			width="32"
			height="32"
			aria-hidden="true"
		>
			<rect
				x="13"
				y="10"
				width="44"
				height="48"
				rx="9"
				fill="#141311"
				transform="rotate(5 35 34)"
			/>
			<rect
				x="7"
				y="6"
				width="45"
				height="48"
				rx="9"
				fill="#FAF6EC"
				stroke="#141311"
				stroke-width="3.4"
			/>
			<rect x="14" y="13" width="22" height="3.2" rx="1.6" fill="#C4B9A3" />
			<circle cx="43.5" cy="14.6" r="2.6" fill="#EF4444" />
			<rect x="14" y="44.5" width="31" height="3.2" rx="1.6" fill="#C4B9A3" />
			<g transform="rotate(-4 30 30)">
				<rect
					x="2.5"
					y="19.5"
					width="55"
					height="21"
					rx="5.5"
					fill="#FFE135"
					stroke="#141311"
					stroke-width="3.2"
				/>
				<path
					d="M18 23.2 H42 V28.2 H39.2 C38.7 26.2 37.6 25.8 35.4 25.8 H32.8 V34.8 C32.8 35.8 33.4 36.1 35.2 36.2 V38 H24.8 V36.2 C26.6 36.1 27.2 35.8 27.2 34.8 V25.8 H24.6 C22.4 25.8 21.3 26.2 20.8 28.2 H18 Z"
					fill="#141311"
				/>
			</g>
		</svg>
	);
}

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
	const examplesHref = meta.path === "/" ? "#examples" : "/#examples";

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
				<link rel="icon" href={`/favicon.ico?v=${ASSET_VER}`} sizes="32x32" />
				<link rel="icon" type="image/svg+xml" href={`/favicon.svg?v=${ASSET_VER}`} />
				<link rel="apple-touch-icon" href={`/apple-touch-icon.png?v=${ASSET_VER}`} />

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

				<link rel="preconnect" href="https://fonts.googleapis.com" />
				<link
					rel="preconnect"
					href="https://fonts.gstatic.com"
					crossorigin="anonymous"
				/>
				<link
					rel="stylesheet"
					href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,800&display=swap"
				/>
				<script
					dangerouslySetInnerHTML={{
						__html: `(function(){try{var s=localStorage.getItem("tml_theme");var d=s==="dark"||(s!=="light"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.theme=d?"dark":"light";r.style.colorScheme=d?"dark":"light";}catch(e){}})();`,
					}}
				/>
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
							<BrandMark />
							<span>{BRAND_NAME}</span>
						</a>
						<nav class="site-nav" aria-label="Primary navigation">
							<a href={examplesHref}>Examples</a>
							<a
								href="/about"
								class={`nav-about${meta.activeNav === "about" ? " active" : ""}`}
							>
								About
							</a>
							<a href={faqHref} class="nav-pill">
								FAQ
							</a>
							<button
								type="button"
								id="btn-theme-toggle"
								class="theme-toggle-btn"
								aria-label="Toggle dark mode"
								aria-live="polite"
								title="Toggle light / dark theme"
							>
								<svg
									class="sun-and-moon"
									aria-hidden="true"
									width="18"
									height="18"
									viewBox="0 0 24 24"
								>
									<mask class="moon" id="theme-moon-mask">
										<rect x="0" y="0" width="100%" height="100%" fill="white" />
										<circle cx="24" cy="10" r="6" fill="black" />
									</mask>
									<circle
										class="sun"
										cx="12"
										cy="12"
										r="6"
										mask="url(#theme-moon-mask)"
										fill="currentColor"
									/>
									<g
										class="sun-beams"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
									>
										<line x1="12" y1="1" x2="12" y2="3" />
										<line x1="12" y1="21" x2="12" y2="23" />
										<line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
										<line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
										<line x1="1" y1="12" x2="3" y2="12" />
										<line x1="21" y1="12" x2="23" y2="12" />
										<line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
										<line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
									</g>
								</svg>
							</button>
						</nav>
					</div>
				</header>

				<main id="main-content">{children}</main>

				<footer class="site-footer">
					<div class="container">
						<div class="footer-grid">
							<div class="footer-col">
								<a href="/" class="brand">
									<BrandMark />
									<span>{BRAND_NAME}</span>
								</a>
								<p>
									Online editorial text match cut studio for short-form creators
									and documentary editors. Create newspaper highlight hooks and
									export crisp 1080p or 4K MP4 with no signup and no watermark.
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
								© 2026 {BRAND_NAME} · Free Online Text Match Cut Studio
							</span>
							<span>Built for TikTok, Reels, YouTube Shorts &amp; CapCut</span>
						</div>
					</div>
				</footer>

				<script
					dangerouslySetInnerHTML={{
						__html: `(function(){var btn=document.getElementById("btn-theme-toggle");if(!btn)return;btn.addEventListener("click",function(){var r=document.documentElement;var next=r.dataset.theme==="dark"?"light":"dark";r.classList.add("theme-switching");r.dataset.theme=next;r.style.colorScheme=next;try{localStorage.setItem("tml_theme",next);}catch(e){}void r.offsetWidth;r.classList.remove("theme-switching");});})();`,
					}}
				/>
				{meta.includeAppJs !== false && (
					<script src={`/app.js?v=${ASSET_VER}`} defer></script>
				)}
			</body>
		</html>
	);
}
