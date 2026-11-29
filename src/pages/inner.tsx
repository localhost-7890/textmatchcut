import { PageLayout } from "./layout.tsx";
import { StudioWorkspace, type StudioPreset } from "./studio.tsx";

interface InnerPageSpec {
	path: string;
	navKey: string;
	title: string;
	description: string;
	h1Main: string;
	h1Highlight: string;
	subtitle: string;
	preset: StudioPreset;
	sectionHeading: string;
	paragraphs: string[];
	bullets: string[];
	faq: { q: string; a: string }[];
}

const INNER_PAGES: Record<string, InnerPageSpec> = {
	"/text-match-cut-generator": {
		path: "/text-match-cut-generator",
		navKey: "generator",
		title: "Text Match Cut Generator — Instant Highlight Cuts | MatchCutLab",
		description:
			"Free browser-based text match cut generator for TikTok, Reels, and Shorts. Customize cut speed, paper texture, sound effects, and export 4K MP4 with zero watermark.",
		h1Main: "Free",
		h1Highlight: "Text Match Cut Generator",
		subtitle:
			"Generate rapid newspaper highlight cuts in seconds. Zero signup, zero ad gates, and deterministic 60 fps MP4 downloads directly in your browser.",
		preset: {
			defaultPhrase: "Stop the scroll",
			defaultHighlight: "scroll",
			defaultAspect: "9:16",
			defaultCuts: 14,
			defaultTheme: "mixed",
		},
		sectionHeading: "Built for High-Speed Kinetic Generation",
		paragraphs: [
			"A dedicated text match cut generator eliminates repetitive manual masking in desktop NLEs. Instead of hunting through stock newspaper scans, aligning every word by hand, and keyframing scale curves across twenty layers, you type a single hook phrase and click one anchor word.",
			"Every cut frame dynamically pairs varied serif, grotesque, and typewriter typefaces with authentic newsprint grain while keeping your focal anchor locked to the exact center pixel. When you need fresh visual variety, tap Shuffle Cuts to spin up a brand-new editorial sequence immediately.",
			"Want full overview tips, comparison tables, and multi-platform presets? Visit our main Text Match Cut homepage or jump directly into Match Cut Edit pacing.",
		],
		bullets: [
			"Instant live preview at 14 cuts/s tuned for vertical retention hooks.",
			"Five built-in highlighter inks including classic yellow, coral red, mint, sky blue, and dark invert.",
			"Frame-by-frame WebCodecs MP4 encoding guarantees zero stutter even at 4K 60 fps.",
			"Zero server uploads: your script, custom background text, and rendered video remain 100% local.",
		],
		faq: [
			{
				q: "How fast can this text match cut generator render a 1080p clip?",
				a: "Most 3-second 1080p clips at 30 fps finish rendering in 3 to 6 seconds inside Chrome, Edge, or Safari with zero cloud render queue.",
			},
			{
				q: "Can I use my own article or script as the flashing background text?",
				a: "Yes. Open Advanced pacing & paper controls and paste your sentences into the Custom background text field—every generated frame will automatically pull lines from your copy.",
			},
		],
	},
	"/match-cut-edit": {
		path: "/match-cut-edit",
		navKey: "edit",
		title: "Match Cut Edit — Documentary Typography Studio | MatchCutLab",
		description:
			"Create a crisp editorial match cut edit online for YouTube essays and documentary intros. Sync cuts to BPM, pick vintage paper palettes, and export 16:9 4K MP4.",
		h1Main: "Editorial",
		h1Highlight: "Match Cut Edit",
		subtitle:
			"Craft documentary-style widescreen typography sequences with BPM beat-sync pacing, vintage archive paper textures, and crisp camera shutter audio.",
		preset: {
			defaultPhrase: "Inside the turning point",
			defaultHighlight: "turning",
			defaultAspect: "16:9",
			defaultCuts: 6,
			defaultTheme: "vintage",
		},
		sectionHeading: "Master Pacing in a Documentary Match Cut Edit",
		paragraphs: [
			"Unlike frantic social hooks, a classic documentary match cut edit breathes slightly slower—typically 4 to 8 cuts per second—so viewers register the shifting print columns, dates, and typography while staying anchored on your central theme.",
			"Use the built-in BPM preset buttons under Advanced controls to lock cuts directly to your soundtrack. At 120 BPM, setting 4 cuts/s triggers exactly two paper swaps per musical beat, creating a polished broadcast rhythm in seconds.",
			"Export in 16:9 1080p or 4K at 24 fps for an authentic cinema cadence, then return to our primary Text Match Cut workspace whenever you also need matching 9:16 vertical teasers.",
		],
		bullets: [
			"Pre-configured 16:9 widescreen canvas with aged archival paper palette.",
			"24 fps film cadence option for seamless drop-in on YouTube documentary timelines.",
			"Synthesized paper shuffle, 16mm film advance, and camera shutter audio baked into MP4.",
			"Adjustable depth-of-field blur keeps surrounding print authentic without distracting from narration.",
		],
		faq: [
			{
				q: "What frame rate works best for a YouTube match cut edit?",
				a: "Choose 24 fps if your main timeline is shot at 23.976/24 fps for a documentary look, or 30 fps for standard YouTube explainers so frames align cleanly without pulldown jitter.",
			},
			{
				q: "How many cuts per second should I pick for readable print context?",
				a: "Between 4 and 6 cuts per second lets viewers sense real headlines flashing past while still locking onto the highlighted word.",
			},
		],
	},
	"/match-cut-transition": {
		path: "/match-cut-transition",
		navKey: "transition",
		title: "Match Cut Transition — Fast Short-Form Bridge Maker | MatchCutLab",
		description:
			"Build a punchy 1.5-second text match cut transition for CapCut, Premiere Pro, TikTok, and Reels. Free browser tool with crisp sound effects and no watermark.",
		h1Main: "Fast",
		h1Highlight: "Match Cut Transition",
		subtitle:
			"Turn any topic keyword into a tight 1.5–2.0 second editorial bridge clip that links talking-head scenes together seamlessly in CapCut or Premiere.",
		preset: {
			defaultPhrase: "Chapter Two",
			defaultHighlight: "Two",
			defaultAspect: "9:16",
			defaultCuts: 16,
			defaultTheme: "newsprint",
		},
		sectionHeading: "How to Drop a Match Cut Transition Between Scenes",
		paragraphs: [
			"A tight match cut transition acts as a visual palate cleanser between talking-head segments or topic shifts. By flashing 14 to 18 rapid newspaper frames over 1.5 seconds around the exact keyword you speak next, you reset viewer attention without relying on generic swipe presets.",
			"Keep clip duration between 1.5s and 2.0s, pair it with the Flash pop or Paper shuffle sound effect, and place the exported MP4 directly on your main video track in CapCut, Premiere Pro, or DaVinci Resolve right on the beat where your next chapter begins.",
			"Explore more presets and full export specifications on our main Text Match Cut homepage.",
		],
		bullets: [
			"Tuned at 16 cuts/s for energetic scene bridges and chapter cards.",
			"Clean H.264 MP4 imports natively into mobile CapCut, Premiere Pro, and Final Cut.",
			"Zero watermark means you can layer blend modes like Multiply or Darken over B-roll cleanly.",
			"Works across 10 languages automatically so localized creator channels keep authentic print texture.",
		],
		faq: [
			{
				q: "How long should a text match cut transition be?",
				a: "For TikTok and Reels, 1.5 seconds is the sweet spot—long enough for the highlighted word to register unmistakably, short enough to keep pacing tight.",
			},
			{
				q: "Can I blend the transition over my own footage in CapCut?",
				a: "Yes. Export on Clean Book or Newsprint paper, place the MP4 on an overlay track in CapCut or Premiere, and set the blend mode to Multiply for an instant print-on-footage look.",
			},
		],
	},
};

export function InnerToolPage({
	path,
	origin,
}: {
	path: string;
	origin: string;
}) {
	const spec = INNER_PAGES[path];
	if (!spec) return null;

	const jsonLd = [
		{
			"@context": "https://schema.org",
			"@type": "WebApplication",
			name: spec.title,
			url: `${origin}${spec.path}`,
			applicationCategory: "MultimediaApplication",
			operatingSystem: "Any (Web Browser)",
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
				activeNav: spec.navKey,
				jsonLd,
			}}
		>
			<section class="hero-section">
				<div class="container">
					<div class="hero-top">
						<div class="eyebrow">
							<span class="eyebrow-dot" aria-hidden="true" />
							<span>Preset Studio · Free MP4 Export · No Watermark</span>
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
					<p class="section-kicker">Workflow Guide</p>
					<h2>{spec.sectionHeading}</h2>
					<div class="prose-columns">
						<div class="prose-block">
							{spec.paragraphs.map((p, idx) => (
								<p key={idx}>{p}</p>
							))}
							<p>
								Looking for the all-in-one studio? Return to our main{" "}
								<a href="/" style="text-decoration:underline;font-weight:600">
									Text Match Cut online generator
								</a>
								.
							</p>
						</div>
						<div class="prose-block">
							<h3>Key Workflow Advantages</h3>
							<ul>
								{spec.bullets.map((b, idx) => (
									<li key={idx}>{b}</li>
								))}
							</ul>
						</div>
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Quick Answers</p>
					<h2>Frequently Asked Questions</h2>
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
}: {
	slug: "about" | "privacy" | "terms";
	origin: string;
}) {
	const map = {
		about: {
			title: "About MatchCutLab — Free Browser Text Match Cut Tool",
			description:
				"Learn how MatchCutLab renders newspaper text match cut animations 100% locally in your browser with no watermark or signup.",
			h1: "About MatchCutLab",
			body: [
				"MatchCutLab is an independent browser-based video utility built for creators, documentary editors, and social media storytellers who want crisp text match cut animations without bloated desktop templates or subscription paywalls.",
				"Every frame, paper grain pattern, typography variation, and sound effect is rendered locally on your machine using modern web standards (HTML5 Canvas 2D, Web Audio API, and WebCodecs).",
			],
		},
		privacy: {
			title: "Privacy Policy | MatchCutLab",
			description:
				"MatchCutLab processes all text match cut videos locally in your browser. Zero uploads, zero account data collection.",
			h1: "Privacy Policy",
			body: [
				"Your text phrases, custom background sentences, and rendered videos are processed 100% locally inside your web browser. We do not upload your inputs or exported videos to any remote server.",
				"Recent creation thumbnails shown in the workspace are saved only in your browser's localStorage and can be cleared anytime from your browser settings.",
			],
		},
		terms: {
			title: "Terms of Use | MatchCutLab",
			description:
				"Terms of use for MatchCutLab free online text match cut video generator.",
			h1: "Terms of Use",
			body: [
				"You may use videos generated with MatchCutLab freely for personal, educational, and commercial projects including monetized YouTube channels, TikTok, Instagram Reels, and client edits.",
				"You are solely responsible for the text content you input and export. The service is provided as-is without warranty.",
			],
		},
	};
	const info = map[slug];

	return (
		<PageLayout
			meta={{
				title: info.title,
				description: info.description,
				path: `/${slug}`,
				origin,
				includeAppJs: false,
			}}
		>
			<section class="container legal-page">
				<h1>{info.h1}</h1>
				{info.body.map((p, i) => (
					<p key={i}>{p}</p>
				))}
				<p style="margin-top:24px">
					<a href="/" style="text-decoration:underline;font-weight:600">
						← Back to Text Match Cut Generator
					</a>
				</p>
			</section>
		</PageLayout>
	);
}
