import { BRAND_NAME, PageLayout } from "./layout.tsx";

interface TemplateCard {
	name: string;
	category: string;
	desc: string;
	img: string;
	specs: string;
	href: string;
}

const TEMPLATES: TemplateCard[] = [
	{
		name: "Vox Newsroom Explainer",
		category: "Finance & News",
		desc: "Warm classic newsprint paired with yellow highlighter ink and crisp paper shuffle pacing for documentary cold opens.",
		img: "/img/example-finance.jpg",
		specs: "9:16 · 12 cuts/s · Newsprint · Yellow",
		href: "/?p=Markets+react+to+Inflation+again.&h=Inflation&ar=9:16&cps=12&theme=newsprint&mk=highlighter&col=%23FFE548",
	},
	{
		name: "True Crime Red Circle",
		category: "Mystery & History",
		desc: "Aged archival paper with hand-drawn red pen loop and subtle RGB chromatic split built for investigative storytelling.",
		img: "/img/example-crime.jpg",
		specs: "9:16 · 8 cuts/s · Vintage · Red Circle",
		href: "/?p=Inside+the+Secret+archive.&h=Secret&ar=9:16&cps=8&theme=vintage&mk=circle&col=%23FF6B5B&rgb=1",
	},
	{
		name: "Clean AI & Tech Essay",
		category: "Tech & Commentary",
		desc: "Sharp modern broadsheet paper with sky blue marker built for YouTube essays, software launches, and SaaS breakdowns.",
		img: "/img/example-ai.jpg",
		specs: "16:9 · 8 cuts/s · Book · Sky Blue",
		href: "/?p=The+shift+in+AI+today.&h=AI&ar=16:9&cps=8&theme=book&mk=highlighter&col=%2360A5FA",
	},
	{
		name: "Declassified Redacted File",
		category: "Policy & Journalism",
		desc: "High-contrast black redacted invert bar over crisp printed lines—ideal for government leaks, legal timelines, and scandals.",
		img: "/img/showcase-matchcut.jpg",
		specs: "16:9 · 6 cuts/s · Book · Redacted Bar",
		href: "/?p=Classified+briefing+leaked&h=Classified&ar=16:9&cps=6&theme=book&mk=redacted&col=%23141311",
	},
	{
		name: "Dark Thriller RGB Hook",
		category: "Horror & Cinema",
		desc: "Charcoal dark paper with automatic warm-white inverted callout and RGB split for late-night storytelling channels.",
		img: "/img/showcase-matchcut.jpg",
		specs: "9:16 · 14 cuts/s · Dark Ink · RGB",
		href: "/?p=Nobody+saw+it+coming&h=Nobody&ar=9:16&cps=14&theme=dark&mk=highlighter&col=%23141311&rgb=1",
	},
	{
		name: "CapCut 1.5s Scene Bridge",
		category: "Short-Form Transition",
		desc: "Tight 16 cuts/s vertical chapter transition designed to snap cleanly between talking-head segments on TikTok and Reels.",
		img: "/img/example-finance.jpg",
		specs: "9:16 · 1.5s · 16 cuts/s · Newsprint",
		href: "/match-cut-transition?p=Chapter+Two&h=Two&ar=9:16&cps=16&dur=1.5&theme=newsprint&col=%23FFE548",
	},
	{
		name: "Instagram 4:5 Portrait Quote",
		category: "Feed & LinkedIn",
		desc: "Editorial 4:5 portrait framing with readable 6 cuts/s cadence and double-underline ink tailored for mobile carousels.",
		img: "/img/example-ai.jpg",
		specs: "4:5 · 6 cuts/s · Book · Underline",
		href: "/newspaper-highlight-effect?p=Clarity+beats+noise&h=Clarity&ar=4:5&cps=6&theme=book&mk=underline&col=%23FFE548",
	},
	{
		name: "Green Screen B-Roll Overlay",
		category: "Premiere & CapCut Compositing",
		desc: "Pure #00FF00 chroma green canvas with solid bright yellow highlight ready for instant one-click keying over footage.",
		img: "/img/example-crime.jpg",
		specs: "9:16 · 12 cuts/s · Green Screen",
		href: "/?p=Watch+what+happens+next&h=happens&ar=9:16&cps=12&bg=greenscreen&mk=highlighter&col=%23FFE548",
	},
];

export function TemplatesPage({
	origin,
	indexable,
}: {
	origin: string;
	indexable: boolean;
}) {
	const jsonLd = [
		{
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: [
				{ "@type": "ListItem", position: 1, name: "Text Match Cut", item: `${origin}/` },
				{
					"@type": "ListItem",
					position: 2,
					name: "Templates",
					item: `${origin}/templates`,
				},
			],
		},
		{
			"@context": "https://schema.org",
			"@type": "CollectionPage",
			name: `Text Match Cut Templates | ${BRAND_NAME}`,
			url: `${origin}/templates`,
			description:
				"Browse ready-to-use text match cut presets for TikTok, Reels, YouTube essays, CapCut transitions, and green screen overlays.",
		},
	];

	return (
		<PageLayout
			meta={{
				title: `Text Match Cut Templates — Free Presets | ${BRAND_NAME}`,
				description:
					"Pick a ready-made text match cut template for Vox explainers, true crime red circles, redacted files, CapCut bridges, and green screen overlays.",
				path: "/templates",
				origin,
				indexable,
				activeNav: "templates",
				jsonLd,
				includeAppJs: false,
			}}
		>
			<section class="hero-section">
				<div class="container">
					<div class="hero-top">
						<div class="eyebrow">
							<span class="eyebrow-dot" aria-hidden="true" />
							<span>8 Ready-to-Use Studio Recipes · 1-Click Load</span>
						</div>
						<h1>
							Free <span class="hl-mark">Text Match Cut</span> Templates
						</h1>
						<p class="hero-subtitle">
							Click any preset below to launch the browser studio pre-loaded
							with its exact paper texture, marker style, cut speed, and aspect
							ratio—free with no watermark.
						</p>
					</div>

					<div class="card-grid-3">
						{TEMPLATES.map((tpl, i) => (
							<article key={i} class="editorial-card">
								<img
									class="example-img"
									src={tpl.img}
									width="640"
									height="400"
									loading="lazy"
									alt={`${tpl.name} editorial video template preview`}
								/>
								<span class="step-num">{tpl.category}</span>
								<h3>{tpl.name}</h3>
								<p class="related-link-desc">{tpl.desc}</p>
								<span class="preview-meta">{tpl.specs}</span>
								<a href={tpl.href} class="btn-secondary" style="text-align:center;margin-top:auto">
									Open in Studio →
								</a>
							</article>
						))}
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Share Your Own Recipe</p>
					<h2>Create &amp; Share Custom Preset Links</h2>
					<div class="prose-columns">
						<div class="prose-block">
							<p>
								Every studio setting—phrase, focal anchor, marker style, paper
								palette, cut speed, duration, and chroma mode—encodes cleanly
								into a shareable URL via the <strong>Copy Link</strong> button.
								Editing tutorials, creator agencies, and channel teams can save
								consistent visual recipes and share them directly in video
								descriptions or team docs.
							</p>
						</div>
						<div class="prose-block">
							<p>
								Want to start from scratch? Return to our main{" "}
								<a href="/" class="inline-link">
									Text Match Cut
								</a>{" "}
								workspace, or explore{" "}
								<a href="/match-cut-edit" class="inline-link">
									Match Cut Edit
								</a>{" "}
								and{" "}
								<a href="/newspaper-highlight-effect" class="inline-link">
									Newspaper Highlight Effect
								</a>
								.
							</p>
						</div>
					</div>
				</div>
			</section>
		</PageLayout>
	);
}
