import { BRAND_NAME, PageLayout } from "./layout.tsx";
import { StudioWorkspace, type StudioPreset } from "./studio.tsx";

interface RelatedLink {
	href: string;
	title: string;
	desc: string;
}

interface InnerPageSpec {
	path: string;
	navKey: string;
	breadcrumbName: string;
	title: string;
	description: string;
	h1Main: string;
	h1Highlight: string;
	subtitle: string;
	preset: StudioPreset;
	showcaseImg: string;
	showcaseWidth: number;
	showcaseHeight: number;
	showcaseAlt: string;
	showcaseCaption: string;
	h2Main: string;
	introParagraphs: string[];
	h2Steps: string;
	steps: { title: string; body: string }[];
	h2Settings: string;
	tableRows: [string, string, string][];
	deepTips: string[];
	faq: { q: string; a: string }[];
	related: RelatedLink[];
}

const INNER_PAGES: Record<string, InnerPageSpec> = {
	"/match-cut-edit": {
		path: "/match-cut-edit",
		navKey: "edit",
		breadcrumbName: "Match Cut Edit",
		title: `Match Cut Edit — Documentary Studio | ${BRAND_NAME}`,
		description:
			"Create a crisp documentary match cut edit in your browser. Sync cuts to BPM, pick vintage archival paper and camera shutter SFX, and export 16:9 4K MP4 free.",
		h1Main: "Editorial",
		h1Highlight: "Match Cut Edit",
		subtitle:
			"Craft widescreen documentary typography sequences with BPM beat-sync pacing, vintage archive paper textures, and crisp camera shutter audio.",
		preset: {
			defaultPhrase: "Inside the turning point",
			defaultHighlight: "turning",
			defaultAspect: "16:9",
			defaultCuts: 6,
			defaultDuration: 3.0,
			defaultTheme: "vintage",
			defaultSound: "shutter",
			defaultColor: "#FFE548",
		},
		showcaseImg: "/img/showcase-matchcut.jpg",
		showcaseWidth: 1200,
		showcaseHeight: 675,
		showcaseAlt: "Widescreen 16:9 documentary match cut edit frame on aged archival paper",
		showcaseCaption:
			"16:9 archival match cut edit frame rendered locally at 6 cuts/s with synchronized camera shutter audio.",
		h2Main: "How Documentary Pacing Defines a Great Match Cut Edit",
		introParagraphs: [
			"A classic documentary match cut edit follows a very different rhythm than a frantic social hook. Instead of flashing twenty illegible frames per second, investigative video essays and YouTube explainers run between 4 and 8 cuts per second so viewers register shifting print columns, dates, and serif headlines while keeping their eyes effortlessly anchored on one highlighted concept.",
			"In film editing theory, a match cut links two shots through shared geometry or composition. Applied to typography, locking one word to the exact optical center pixel across every frame creates an immediate sense of research depth—turning plain narration into tactile archival evidence without spending an hour masking paper scans in After Effects.",
			"This studio opens pre-configured for widescreen 16:9 timelines on warm vintage paper with mechanical camera shutter clicks. Dial in Slow (6 cuts/s) to match measured narration, or click Multi-line script to step through a three-part chapter thesis in one seamless MP4.",
		],
		h2Steps: "Step-by-Step Match Cut Edit Workflow for Premiere & Resolve",
		steps: [
			{
				title: "Pick 1080p HD or 4K Ultra resolution",
				body: "Keep 1080p at 30 fps for fast turnaround on standard YouTube explainers, or open Pro & Editor Settings to switch to 4K Ultra or 60 fps when you plan to punch in or add handheld keyframes in Premiere or Resolve.",
			},
			{
				title: "Dial in readable documentary cadence",
				body: "For narration-led sections, Slow (6 cuts/s) keeps changing headlines and bylines readable without distracting from your voiceover. Step up to 8–12 cuts/s when building tension toward a chapter reveal.",
			},
			{
				title: "Feed real script excerpts into Custom Background",
				body: "Open Pro & Editor Settings and paste two or three sentences from your actual research notes, earnings transcript, or historical quote. Every flashing page behind your focal word will display authentic copy tied directly to your story.",
			},
		],
		h2Settings: "Recommended Match Cut Edit Settings by Video Format",
		tableRows: [
			["YouTube Video Essay", "16:9 · 1080p or 4K · 30 fps", "4–6 cuts/s · Vintage Paper · Camera Shutter"],
			["Investigative Podcast Clip", "16:9 or 1:1 · 1080p · 30 fps", "6–8 cuts/s · Red Circle · Film Advance"],
			["Chapter Title Card", "16:9 · 4K · 30 fps · 2.5s", "6 cuts/s · Redacted Bar · Typewriter"],
			["Overlay on Archival B-Roll", "16:9 · 1080p · White Multiply", "6 cuts/s · Yellow Highlighter · Blend: Multiply"],
		],
		deepTips: [
			"Keep zoom push-in gentle (1.20× to 1.35×) on 16:9 screens so multi-column newspaper margins stay visible around the focal line.",
			"Export at 4K when you plan to add subtle handheld camera shake or punch-in keyframes inside DaVinci Resolve or Premiere Pro.",
			"Use camera shutter or 16mm film advance audio on cut points, then duck the track by -8 dB under your voiceover for clean broadcast clarity.",
			"Need a matching vertical trailer for Shorts or Reels? Export your 16:9 clip, then tap Flip 16:9 / 9:16 in the post-export bar to render the vertical version in five seconds.",
		],
		faq: [
			{
				q: "What frame rate works best for a YouTube match cut edit?",
				a: "Use 30 fps for standard desktop explainers and documentaries, or switch to 60 fps inside Pro & Editor Settings for ultra-fluid motion edits. Deterministic frame-by-frame WebCodecs rendering keeps every cut locked strictly to frame boundaries.",
			},
			{
				q: "How many cuts per second keep background print readable?",
				a: "Between 4 and 6 cuts per second gives viewers enough time to sense shifting mastheads, dates, and typography while keeping total focus on the highlighted word.",
			},
			{
				q: "Can I add a match cut edit over my own footage without green edges?",
				a: "Yes. Choose Pure White (Multiply) under Background mode, export the MP4, and set the clip blend mode to Multiply in Premiere Pro, Final Cut, or DaVinci Resolve for clean ink-on-footage compositing.",
			},
			{
				q: "Does the exported MP4 include synchronized sound effects?",
				a: "Yes. Camera shutter, film advance, typewriter, and paper shuffle effects are synthesized locally and muxed into the MP4 AAC track aligned to each exact cut transition frame.",
			},
		],
		related: [
			{
				href: "/",
				title: "Text Match Cut",
				desc: "Return to our primary all-in-one generator with all presets, multi-beat hooks, and format guides.",
			},
			{
				href: "/match-cut-transition",
				title: "Match Cut Transition",
				desc: "Build fast 1.5-second vertical scene bridges tuned for CapCut, TikTok, and Reels.",
			},
			{
				href: "/newspaper-highlight-effect",
				title: "Newspaper Highlight Effect",
				desc: "Create classic broadsheet front-page callouts and hand-drawn red circle reveals.",
			},
		],
	},
	"/match-cut-transition": {
		path: "/match-cut-transition",
		navKey: "transition",
		breadcrumbName: "Match Cut Transition",
		title: `Match Cut Transition — Fast Bridge Maker | ${BRAND_NAME}`,
		description:
			"Make a tight 1.5s text match cut transition for CapCut, TikTok, Reels, and Premiere. Free browser tool with 16 cuts/s pacing, flash SFX, and no watermark.",
		h1Main: "Fast",
		h1Highlight: "Match Cut Transition",
		subtitle:
			"Turn any spoken keyword into a tight 1.5-second editorial bridge clip that connects talking-head scenes cleanly in CapCut, TikTok, or Premiere.",
		preset: {
			defaultPhrase: "Chapter Two",
			defaultHighlight: "Two",
			defaultAspect: "9:16",
			defaultCuts: 16,
			defaultDuration: 1.5,
			defaultTheme: "newsprint",
			defaultSound: "flash",
			defaultColor: "#FFE548",
		},
		showcaseImg: "/img/example-finance.jpg",
		showcaseWidth: 640,
		showcaseHeight: 400,
		showcaseAlt: "Rapid newsprint match cut transition frame for vertical TikTok and CapCut edits",
		showcaseCaption:
			"1.5-second vertical match cut transition pre-tuned at 16 cuts/s with crisp flash pop audio for scene changes.",
		h2Main: "Why a Match Cut Transition Beats Generic Swipe Effects",
		introParagraphs: [
			"Standard zoom blurs and whoosh swipes blend into the background of modern vertical feeds. A tight match cut transition resets viewer attention in 1.5 seconds by flashing 20 to 24 rapid newspaper frames anchored on the exact keyword introducing your next point—giving talking-head videos instant editorial polish.",
			"Because the transition uses one stationary typographic anchor at the center of the screen, viewers never feel visual whiplash even at 16 cuts per second. The moment the clip ends, cutting straight back to your A-roll feels crisp, intentional, and rhythmically locked to your narration.",
			"This workspace opens pre-configured at 9:16 vertical, 16 cuts/s, 1.5 seconds duration, and Flash pop sound effects so you can type a chapter word and drop a finished bridge clip into CapCut in under twenty seconds.",
		],
		h2Steps: "How to Layer a Match Cut Transition in CapCut & Premiere",
		steps: [
			{
				title: "Pick the exact pivot word from your script",
				body: "Choose the strongest noun or number that starts your next segment—such as 'Chapter Two', 'Secret', '$10 Million', or 'Mistake'. One to two words read instantaneously during a 1.5-second bridge.",
			},
			{
				title: "Check vertical framing with Safe Zone",
				body: "Toggle Safe Zone in the preview toolbar to verify your highlighted word stays centered well above TikTok captions and clear of right-hand engagement buttons before downloading.",
			},
			{
				title: "Cut on the downbeat or spoken syllable",
				body: "Place the exported MP4 on your timeline 4 frames before you speak the anchor word. For transparent-style B-roll transitions, export in Pure White mode and set CapCut Blend to Multiply.",
			},
		],
		h2Settings: "Optimal Match Cut Transition Timings for Short-Form Retention",
		tableRows: [
			["Scene Bridge (Talking Head)", "9:16 · 1.5s · 16 cuts/s", "Newsprint · Flash Pop SFX · 30 fps"],
			["Cold Open Hook (First 2s)", "9:16 · 2.0s · 12–14 cuts/s", "Mixed Papers · Paper Shuffle · 60 fps"],
			["Topic Reveal Over B-Roll", "9:16 · 1.5s · White Multiply", "Yellow Highlighter · CapCut Blend: Multiply"],
			["Suspense Chapter Cut", "9:16 · 2.0s · 14 cuts/s", "Dark Thriller + RGB Split · Camera Shutter"],
		],
		deepTips: [
			"Keep transition duration between 1.5s and 2.0s; anything longer than 2.5s starts feeling like a standalone section rather than a crisp bridge.",
			"Enable Subtle RGB Chromatic Split under More options for energetic tech, gaming, or high-tempo creator channels.",
			"Because exported files have zero watermark, you can keyframe a quick 100% → 115% scale punch across the last 6 frames inside CapCut to launch seamlessly into your next shot.",
			"Save your channel's exact transition look with Copy Link so every episode reuses identical colors, font pacing, and audio signatures.",
		],
		faq: [
			{
				q: "How long should a text match cut transition last?",
				a: "For TikTok, Reels, and Shorts, 1.5 seconds is the ideal bridge length—long enough for the highlighted keyword to lock into memory, short enough to preserve fast retention pacing.",
			},
			{
				q: "Can I blend a match cut transition directly over my own footage in CapCut?",
				a: "Yes. Select the White Multiply preset chip to render clean ink and highlighter strokes on a pure white canvas, then set the clip's Blend Mode to Multiply inside CapCut or Premiere Pro.",
			},
			{
				q: "Will a 16 cuts/s transition stutter on older phones?",
				a: "No. Exporting at 30 fps or 60 fps in standard H.264 MP4 produces a lightweight constant-frame-rate clip that plays back smoothly on every iPhone, Android device, and mobile editor.",
			},
			{
				q: "Is Green Screen export available for chroma-key transitions?",
				a: "Yes. Click the Green Screen preset chip (or choose Green Screen under Background mode) to render your animated text over pure #00FF00 chroma green.",
			},
		],
		related: [
			{
				href: "/",
				title: "Text Match Cut",
				desc: "Open the main all-in-one studio for custom scripts, multi-beat hooks, and full export presets.",
			},
			{
				href: "/match-cut-edit",
				title: "Match Cut Edit",
				desc: "Switch to 16:9 widescreen documentary pacing with BPM beat-sync and archival textures.",
			},
			{
				href: "/newspaper-highlight-effect",
				title: "Newspaper Highlight Effect",
				desc: "Build classic broadsheet front-page clippings with yellow marker or red pen circles.",
			},
		],
	},
	"/newspaper-highlight-effect": {
		path: "/newspaper-highlight-effect",
		navKey: "newspaper",
		breadcrumbName: "Newspaper Highlight Effect",
		title: `Newspaper Highlight Effect — Free Maker | ${BRAND_NAME}`,
		description:
			"Create a realistic newspaper highlight effect video online in seconds. Customize paper texture, yellow marker or red circle callouts, and export 4K MP4 free.",
		h1Main: "Editorial",
		h1Highlight: "Newspaper Highlight Effect",
		subtitle:
			"Turn any headline or quote into an authentic broadsheet clipping animation with realistic print grain, custom paper tones, and analog highlighter strokes.",
		preset: {
			defaultPhrase: "Breaking archival report",
			defaultHighlight: "archival",
			defaultAspect: "1:1",
			defaultCuts: 8,
			defaultDuration: 3.0,
			defaultTheme: "newsprint",
			defaultSound: "paper",
			defaultColor: "#FFE548",
		},
		showcaseImg: "/img/example-crime.jpg",
		showcaseWidth: 640,
		showcaseHeight: 400,
		showcaseAlt: "Newspaper highlight effect on aged paper with editorial marker callout",
		showcaseCaption:
			"Authentic broadsheet newspaper highlight effect with multi-column rules, datelines, and tactile paper grain.",
		h2Main: "What Makes a Newspaper Highlight Effect Look Authentic",
		introParagraphs: [
			"A convincing newspaper highlight effect relies on three subtle print details that generic text templates miss: realistic newsprint grain, asymmetrical serif-and-column typography, and multiply-blended marker ink that lets paper texture breathe through the color stroke.",
			"When a bright yellow highlighter or hand-drawn red circle calls out a single keyword inside dense printed columns, viewers instinctively associate the frame with investigative journalism, historical archives, and verified reporting—dramatically elevating perceived credibility on finance, history, and explainer channels.",
			"This preset opens in 1:1 square editorial framing on warm newsprint at 8 cuts per second with crisp paper shuffle audio. Paste your own sentences into Custom background text inside Pro & Editor Settings to print real excerpts around your headline, or switch to Red Circle or Redacted Bar for true-crime and declassified-file aesthetics.",
		],
		h2Steps: "Customize Every Detail of Your Newspaper Highlight Effect",
		steps: [
			{
				title: "Choose your paper era and ink",
				body: "Pick Classic Newsprint for modern journalism, Aged Archive Paper for historical documentaries, Clean Book Print for academic essays, or Dark Ink Charcoal for high-contrast thrillers.",
			},
			{
				title: "Switch between Highlighter, Red Circle, and Redacted Bar",
				body: "Pick an Editorial Style right in the main panel or open Pro & Editor Settings → Marker style to swap classic yellow highlighter for a hand-drawn red pen loop, double editorial underline, or declassified black redacted bar.",
			},
			{
				title: "Match surrounding print to your language",
				body: "Our procedural press engine generates localized mastheads, volume numbers, and multi-column lines across 10 languages automatically—including Chinese, Japanese, Korean, Spanish, French, and German.",
			},
		],
		h2Settings: "Newspaper Highlight Effect Presets by Content Niche",
		tableRows: [
			["Finance & Macro News", "Newsprint · Yellow Highlighter", "1:1 or 16:9 · 8 cuts/s · Paper Shuffle"],
			["True Crime & Mystery", "Aged Archive · Hand-Drawn Red Circle", "9:16 · 6–8 cuts/s · Camera Shutter"],
			["Declassified / Policy", "Clean Book · Redacted Bar", "16:9 · 4–6 cuts/s · Typewriter Key"],
			["Book & Essay Quotes", "Clean Book · Sky Blue / Underline", "1:1 · 6 cuts/s · No Sound or Paper Shuffle"],
		],
		deepTips: [
			"Lower background blur to 0.3×–0.5× when you want surrounding custom headlines and newspaper dates to stay semi-legible for eagle-eyed viewers.",
			"Use 1:1 square framing for Instagram Feed, X/Twitter, and LinkedIn posts where full vertical 9:16 gets cropped in preview cards.",
			"Pair a slower 4–6 cuts/s newspaper highlight effect with subtle zoom push-in (1.25×) to emulate an optical rostrum camera moving across a physical broadsheet.",
			"Need rapid viral pacing instead? Jump back to our main Text Match Cut studio or switch to Match Cut Transition for 1.5-second vertical cuts.",
		],
		faq: [
			{
				q: "How do I put my own article sentences onto the newspaper background?",
				a: "Open More options and paste your paragraph into Custom background text. Even a single long paragraph is automatically sliced into varied editorial rows so adjacent lines never repeat mechanically.",
			},
			{
				q: "Can I use a red circle instead of a yellow highlighter?",
				a: "Yes. Click the Red Circle preset chip at the top of the workspace (or select Hand-Drawn Circle under Marker style) to draw an organic editorial red pen loop around your focal word.",
			},
			{
				q: "Does the newspaper highlight effect work with Chinese, Japanese, or Korean text?",
				a: "Yes. Auto language mode detects CJK scripts, switches to authentic serif/sans print fonts and localized newspaper mastheads, and uses browser word segmentation so you can highlight any individual word.",
			},
			{
				q: "Are exported newspaper animations free of watermarks and copyright issues?",
				a: "100% free and watermark-free. Every paper texture, layout, and sound effect is generated procedurally in your browser with zero copyrighted scans.",
			},
		],
		related: [
			{
				href: "/",
				title: "Text Match Cut",
				desc: "Visit our main browser studio for rapid multi-beat hooks and full platform export presets.",
			},
			{
				href: "/match-cut-edit",
				title: "Match Cut Edit",
				desc: "Explore widescreen 16:9 documentary pacing with BPM beat-sync and archival aesthetics.",
			},
			{
				href: "/match-cut-transition",
				title: "Match Cut Transition",
				desc: "Build fast 1.5-second vertical bridge clips for CapCut, TikTok, and Instagram Reels.",
			},
		],
	},
};

export function InnerToolPage({
	path,
	origin,
	indexable,
}: {
	path: string;
	origin: string;
	indexable: boolean;
}) {
	const spec = INNER_PAGES[path];
	if (!spec) return null;

	const jsonLd = [
		{
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: [
				{
					"@type": "ListItem",
					position: 1,
					name: "Text Match Cut",
					item: `${origin}/`,
				},
				{
					"@type": "ListItem",
					position: 2,
					name: spec.breadcrumbName,
					item: `${origin}${spec.path}`,
				},
			],
		},
		{
			"@context": "https://schema.org",
			"@type": "WebApplication",
			name: `${BRAND_NAME} — ${spec.breadcrumbName}`,
			url: `${origin}${spec.path}`,
			description: spec.description,
			applicationCategory: "MultimediaApplication",
			operatingSystem: "Any (Web Browser)",
			screenshot: `${origin}${spec.showcaseImg}`,
			offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
		},
		{
			"@context": "https://schema.org",
			"@type": "FAQPage",
			mainEntity: spec.faq.map((item) => ({
				"@type": "Question",
				name: item.q,
				acceptedAnswer: { "@type": "Answer", text: item.a },
			})),
		},
	];

	return (
		<PageLayout
			meta={{
				title: spec.title,
				description: spec.description,
				path: spec.path,
				origin,
				indexable,
				activeNav: spec.navKey,
				jsonLd,
			}}
		>
			<section class="hero-section">
				<div class="container">
					<div class="hero-top">
						<div class="eyebrow">
							<span class="eyebrow-dot" aria-hidden="true" />
							<span>Dedicated Preset · Free 4K MP4 · No Watermark</span>
						</div>
						<h1>
							{spec.h1Main} <span class="hl-mark">{spec.h1Highlight}</span>
						</h1>
						<p class="hero-subtitle">{spec.subtitle}</p>
					</div>

					<StudioWorkspace preset={spec.preset} />
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Editorial Breakdown</p>
					<h2>{spec.h2Main}</h2>
					<figure class="showcase-figure">
						<img
							src={spec.showcaseImg}
							width={String(spec.showcaseWidth)}
							height={String(spec.showcaseHeight)}
							style={`aspect-ratio:${spec.showcaseWidth} / ${spec.showcaseHeight}`}
							loading="lazy"
							alt={spec.showcaseAlt}
						/>
						<figcaption>{spec.showcaseCaption}</figcaption>
					</figure>
					<div class="prose-columns">
						<div class="prose-block">
							{spec.introParagraphs.map((p, idx) => (
								<p key={idx}>{p}</p>
							))}
							<p>
								Looking for our primary all-in-one workspace? Jump to the{" "}
								<a href="/" class="inline-link">
									Text Match Cut
								</a>{" "}
								homepage anytime.
							</p>
						</div>
						<div class="prose-block">
							<h3>Pro Editing &amp; Export Tips</h3>
							<ul>
								{spec.deepTips.map((tip, idx) => (
									<li key={idx}>{tip}</li>
								))}
							</ul>
						</div>
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Workflow Guide</p>
					<h2>{spec.h2Steps}</h2>
					<div class="card-grid-3">
						{spec.steps.map((st, idx) => (
							<article key={idx} class="editorial-card">
								<span class="step-num">STEP 0{idx + 1}</span>
								<h3>{st.title}</h3>
								<p class="related-link-desc">{st.body}</p>
							</article>
						))}
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Reference Presets</p>
					<h2>{spec.h2Settings}</h2>
					<div class="spec-table-wrap">
						<table class="spec-table">
							<thead>
								<tr>
									<th>Use Case</th>
									<th>Geometry &amp; Timing</th>
									<th>Recommended Look &amp; SFX</th>
								</tr>
							</thead>
							<tbody>
								{spec.tableRows.map((row, idx) => (
									<tr key={idx}>
										<td>
											<strong>{row[0]}</strong>
										</td>
										<td>{row[1]}</td>
										<td>{row[2]}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Related Studios</p>
					<h2>More Workflows on {BRAND_NAME}</h2>
					<div class="card-grid-3">
						{spec.related.map((rel, idx) => (
							<article key={idx} class="related-card">
								<a href={rel.href} class="related-card-link">
									{rel.title}
								</a>
								<p class="related-link-desc">{rel.desc}</p>
							</article>
						))}
					</div>
				</div>
			</section>

			<section id="faq" class="content-section">
				<div class="container">
					<p class="section-kicker">Quick Answers</p>
					<h2>{spec.breadcrumbName} FAQ</h2>
					<div class="faq-list">
						{spec.faq.map((item, idx) => (
							<details key={idx} class="faq-item" open={idx === 0}>
								<summary>{item.q}</summary>
								<div class="faq-answer">{item.a}</div>
							</details>
						))}
					</div>
				</div>
			</section>
		</PageLayout>
	);
}

export function LegalPage({
	slug,
	origin,
	indexable,
}: {
	slug: "about" | "contact" | "privacy" | "terms";
	origin: string;
	indexable: boolean;
}) {
	const metaMap = {
		about: {
			title: `About ${BRAND_NAME} — Browser Editorial Video Tool`,
			description: `Learn how ${BRAND_NAME} renders newspaper highlight and match cut videos 100% locally in your browser with zero watermark or uploads.`,
			h1: `About ${BRAND_NAME}`,
		},
		contact: {
			title: `Contact ${BRAND_NAME} — Support & Feedback`,
			description: `Contact the ${BRAND_NAME} team for feature requests, bug reports, licensing questions, or partnership inquiries.`,
			h1: `Contact ${BRAND_NAME}`,
		},
		privacy: {
			title: `Privacy Policy | ${BRAND_NAME}`,
			description: `Read the ${BRAND_NAME} privacy policy covering local browser rendering, cookies, analytics, GDPR, and CCPA rights.`,
			h1: "Privacy Policy",
		},
		terms: {
			title: `Terms of Use | ${BRAND_NAME}`,
			description: `Terms of use and commercial licensing rules for videos exported with ${BRAND_NAME}.`,
			h1: "Terms of Use",
		},
	};

	const info = metaMap[slug];

	return (
		<PageLayout
			meta={{
				title: info.title,
				description: info.description,
				path: `/${slug}`,
				origin,
				indexable,
				includeAppJs: false,
			}}
		>
			<section class="container legal-page">
				<h1>{info.h1}</h1>

				{slug === "about" && (
					<>
						<p>
							{BRAND_NAME} is an independent browser-based motion studio built
							for video essayists, journalists, and short-form creators who need
							sharp newspaper highlight and typographic match cut sequences
							without complex desktop templates or recurring render fees.
						</p>
						<h2>100% Client-Side Engineering</h2>
						<p>
							Every frame, paper grain texture, marker stroke, and procedural
							cut sound effect is computed directly inside your web browser via
							HTML5 Canvas 2D, Web Audio API, and hardware-accelerated
							WebCodecs. Because nothing renders on remote servers, your
							unreleased scripts stay private and exports finish in seconds with
							no render queue.
						</p>
						<h2>Designed Around Real Editing Workflows</h2>
						<p>
							Rather than forcing accounts or blocking exports with ad
							countdowns, we focus on features editors actually ask for:
							multi-line hook sequences, optical tilt-shift depth of field,
							multilingual print
							support across ten languages, TikTok Safe Zone guides, and green
							screen or pure white Multiply overlays ready for CapCut, Premiere
							Pro, and DaVinci Resolve.
						</p>
						<p>
							Have an idea for a new editorial motion preset? Reach out anytime
							via our{" "}
							<a href="/contact" class="inline-link">
								Contact page
							</a>
							.
						</p>
					</>
				)}

				{slug === "contact" && (
					<>
						<p>
							We welcome bug reports, browser compatibility notes, feature
							suggestions, and commercial or press inquiries.
						</p>
						<h2>Direct Email</h2>
						<p>
							For general support, product feedback, or copyright inquiries,
							email us directly at{" "}
							<a href="mailto:support@textmatchlab.com" class="inline-link">
								support@textmatchlab.com
							</a>
							. We review messages daily and typically respond within 1–2
							business days.
						</p>
						<h2>Helpful Details for Bug Reports</h2>
						<ul>
							<li>Your browser name and version (e.g., Chrome 130, Safari 18)</li>
							<li>Selected export resolution, aspect ratio, and format</li>
							<li>
								Whether you were using Single Phrase or Multi-Beat Hook mode
							</li>
						</ul>
					</>
				)}

				{slug === "privacy" && (
					<>
						<p>
							<strong>Last updated:</strong> November 29, 2026
						</p>
						<p>
							{BRAND_NAME} respects your privacy. This Privacy Policy explains
							what information is processed when you visit our website and use
							our browser-based video tools.
						</p>
						<h2>1. Local Video &amp; Text Processing</h2>
						<p>
							All phrases, multi-beat hook lines, custom background sentences,
							audio tracks, and exported MP4/WebM files are generated 100%
							locally on your device inside your web browser. We do not upload,
							store, or inspect your creative inputs or downloaded videos on our
							servers.
						</p>
						<h2>2. Browser Local Storage</h2>
						<p>
							When you export a clip, {BRAND_NAME} stores compact 88×88 preview
							thumbnails and basic preset settings inside your browser&apos;s{" "}
							<code>localStorage</code> so you can quickly reload recent edits.
							This data never leaves your browser and can be deleted anytime via
							your browser&apos;s site data settings.
						</p>
						<h2>3. Cookies, Analytics &amp; Advertising Partners</h2>
						<p>
							We may use privacy-friendly aggregate traffic analytics (such as
							Cloudflare Web Analytics) to measure page performance and detect
							broken routes. In the future, we may display non-intrusive
							third-party advertisements through Google AdSense. Third-party
							vendors, including Google, use cookies to serve ads based on a
							user&apos;s prior visits to this or other websites.
						</p>
						<p>
							You may review how Google uses data from partner sites at{" "}
							<a
								href="https://policies.google.com/technologies/ads"
								target="_blank"
								rel="noopener noreferrer"
								class="inline-link"
							>
								Google Advertising Privacy &amp; Terms
							</a>{" "}
							and opt out of personalized advertising at{" "}
							<a
								href="https://www.google.com/settings/ads"
								target="_blank"
								rel="noopener noreferrer"
								class="inline-link"
							>
								Google Ads Settings
							</a>{" "}
							or{" "}
							<a
								href="https://optout.aboutads.info/"
								target="_blank"
								rel="noopener noreferrer"
								class="inline-link"
							>
								aboutads.info
							</a>
							.
						</p>
						<h2>4. Children&apos;s Privacy (COPPA) &amp; Data Retention</h2>
						<p>
							{BRAND_NAME} is a general-audience creative utility not directed
							to children under 13, and we do not knowingly collect personal
							information from children. Standard edge server logs processed by
							Cloudflare for DDoS protection and reliability are retained only
							for short operational security windows.
						</p>
						<h2>5. GDPR &amp; CCPA Rights</h2>
						<p>
							If you reside in the European Economic Area (EEA), the UK, or
							California, you have the right to request access to, correction
							of, or deletion of personal information. Because {BRAND_NAME} acts
							as an independent browser-side tool controller requiring zero
							accounts and zero file uploads, we hold no personal profile data.
							Contact{" "}
							<a href="mailto:support@textmatchlab.com" class="inline-link">
								support@textmatchlab.com
							</a>{" "}
							for any privacy inquiry.
						</p>
					</>
				)}

				{slug === "terms" && (
					<>
						<p>
							<strong>Last updated:</strong> November 29, 2026
						</p>
						<p>
							By accessing or using {BRAND_NAME}, you agree to these Terms of
							Use.
						</p>
						<h2>1. Commercial &amp; Personal Usage License</h2>
						<p>
							Videos and animations generated through {BRAND_NAME} may be used
							freely in personal, educational, and commercial projects—including
							monetized YouTube channels, TikTok, Instagram Reels, podcasts, and
							client deliverables—with no attribution or watermark required.
						</p>
						<h2>2. User Content Responsibility</h2>
						<p>
							You retain full responsibility for all text, quotes, and custom
							background copy you enter and export. You agree not to use the
							service to generate defamatory, illegal, or copyright-infringing
							material.
						</p>
						<h2>3. Service Availability &amp; Disclaimer</h2>
						<p>
							{BRAND_NAME} is provided on an &quot;as-is&quot; and
							&quot;as-available&quot; basis without warranties of any kind.
							Video export capabilities depend on your browser&apos;s support
							for HTML5 Canvas, Web Audio, WebCodecs, or MediaRecorder APIs.
						</p>
						<h2>4. Limitation of Liability &amp; Updates</h2>
						<p>
							To the maximum extent permitted by applicable law, {BRAND_NAME}{" "}
							shall not be liable for any indirect, incidental, or consequential
							damages arising from use of the service. We may update these terms
							periodically; continued use constitutes acceptance of the revised
							terms.
						</p>
						<h2>5. Contact</h2>
						<p>
							Questions about these terms may be sent to{" "}
							<a href="mailto:support@textmatchlab.com" class="inline-link">
								support@textmatchlab.com
							</a>
							.
						</p>
					</>
				)}

				<p style="margin-top:28px">
					<a href="/" class="inline-link">
						← Back to Text Match Cut
					</a>
				</p>
			</section>
		</PageLayout>
	);
}

export function NotFoundPage({ origin }: { origin: string }) {
	return (
		<PageLayout
			meta={{
				title: `Page Not Found | ${BRAND_NAME}`,
				description: `The page you requested could not be found on ${BRAND_NAME}.`,
				path: "/404",
				origin,
				indexable: false,
				includeAppJs: false,
			}}
		>
			<section class="container legal-page">
				<h1>404 — Page Not Found</h1>
				<p>
					The route you requested does not exist or has moved. Choose one of our
					free browser studios below:
				</p>
				<ul>
					<li>
						<a href="/" class="inline-link">
							Text Match Cut (Main Studio)
						</a>
					</li>
					<li>
						<a href="/match-cut-edit" class="inline-link">
							Match Cut Edit (16:9 Documentary)
						</a>
					</li>
					<li>
						<a href="/match-cut-transition" class="inline-link">
							Match Cut Transition (1.5s Vertical Bridge)
						</a>
					</li>
					<li>
						<a href="/newspaper-highlight-effect" class="inline-link">
							Newspaper Highlight Effect
						</a>
					</li>
				</ul>
			</section>
		</PageLayout>
	);
}
