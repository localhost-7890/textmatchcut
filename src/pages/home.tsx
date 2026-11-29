import { BRAND_NAME, PageLayout } from "./layout.tsx";
import { StudioWorkspace } from "./studio.tsx";

const FAQ_ITEMS = [
	{
		q: "What is a text match cut?",
		a: "A text match cut is a fast editorial video effect where one highlighted word or short phrase stays locked at the optical center of the frame while dozens of newspaper clippings, book pages, and typefaces flash rapidly behind it. Because the eye tracks one stationary anchor, viewers read your focal phrase instantly even at 12 cuts per second.",
	},
	{
		q: "Is this text match cut generator completely free with no watermark?",
		a: "Yes. You can preview, customize, and export every video in 1080p HD or 4K Ultra at 30 or 60 fps with zero watermark, no account signup, and no forced ad countdown before download.",
	},
	{
		q: "Does my script or exported video get uploaded to a server?",
		a: "Never. Every frame, paper grain pattern, marker stroke, and synthesized sound effect is rendered locally inside your browser using HTML5 Canvas, Web Audio, and WebCodecs. Your text never leaves your device.",
	},
	{
		q: "How does Multi-line hook mode work?",
		a: "Click “+ Multi-line script” above the text input and enter 2 to 6 short lines—one per line. Wrap any word in asterisks like *AI* to pin it as the focal anchor for that beat. The studio automatically stitches every beat on clean cut boundaries into one seamless opening sequence.",
	},
	{
		q: "Which video format does it export for CapCut, Premiere Pro, or TikTok?",
		a: "It exports clean constant-frame-rate MP4 (H.264 + AAC audio) by default, which drops straight into TikTok, Instagram Reels, YouTube Shorts, CapCut, Adobe Premiere Pro, DaVinci Resolve, and Final Cut Pro without conversion. If a browser does not support WebCodecs MP4, it automatically falls back to browser recording with synced audio.",
	},
	{
		q: "What cut speed works best for TikTok hooks vs. YouTube essays?",
		a: "Use Viral (12 cuts/s) or Fast (16 cuts/s) for energetic TikTok, Reels, and YouTube Shorts hooks. For documentary narration and YouTube video essays, Slow (6 cuts/s) keeps shifting headlines and mastheads readable while locking attention on your highlighted word.",
	},
	{
		q: "Can I export Green Screen or Pure White overlays to blend over B-roll?",
		a: "Yes. Open Pro & Editor Settings → Export backdrop and choose Green Screen (#00FF00) for one-click chroma keying, or Pure White (Multiply) to overlay ink and highlighter directly over footage using Multiply blend mode in CapCut, Premiere Pro, or DaVinci Resolve.",
	},
	{
		q: "Can I use these exported videos in monetized YouTube or client projects?",
		a: "Yes. All paper textures, editorial layouts, and procedural sound effects are generated algorithmically in your browser with no copyrighted stock footage or third-party audio samples, making every download safe for commercial channels.",
	},
];

export function HomePage({
	origin,
	indexable,
}: {
	origin: string;
	indexable: boolean;
}) {
	const jsonLd = [
		{
			"@context": "https://schema.org",
			"@type": "WebApplication",
			name: `${BRAND_NAME} — Text Match Cut Generator`,
			url: `${origin}/`,
			applicationCategory: "MultimediaApplication",
			operatingSystem: "Any (Web Browser)",
			browserRequirements: "Requires modern browser with HTML5 Canvas",
			screenshot: `${origin}/img/showcase-matchcut.jpg`,
			featureList: [
				"Browser-side 4K 60fps MP4 H.264 export",
				"Multi-beat hook sequence generator",
				"Hand-drawn circle, redacted bar, and highlighter markers",
				"Green screen and Multiply overlay modes",
				"10-language newspaper corpus and custom background script",
			],
			offers: {
				"@type": "Offer",
				price: "0",
				priceCurrency: "USD",
			},
			description:
				"Free browser-based text match cut generator for newspaper highlight animations, multi-beat hooks, and 4K 60fps MP4 exports with no watermark.",
		},
		{
			"@context": "https://schema.org",
			"@type": "FAQPage",
			mainEntity: FAQ_ITEMS.map((item) => ({
				"@type": "Question",
				name: item.q,
				acceptedAnswer: {
					"@type": "Answer",
					text: item.a,
				},
			})),
		},
	];

	return (
		<PageLayout
			meta={{
				title: `Text Match Cut — Free Online Generator | ${BRAND_NAME}`,
				description:
					"Make a free text match cut video in your browser. Highlight any word, pick an editorial newspaper style, and export 1080p or 4K MP4 with zero watermark.",
				path: "/",
				origin,
				indexable,
				activeNav: "home",
				jsonLd,
			}}
		>
			<section class="hero-section">
				<div class="container">
					<div class="hero-top">
						<div class="eyebrow">
							<span class="eyebrow-dot" aria-hidden="true" />
							<span>100% Browser-Side · No Signup · No Ad Wall</span>
						</div>
						<h1>
							Free <span class="hl-mark">Text Match Cut</span> Generator
						</h1>
						<p class="hero-subtitle">
							Make a newspaper-style text match cut right in your browser.
							Highlight a word or multi-beat hook and export 4K 60 fps MP4 with
							zero watermark.
						</p>
					</div>

					<StudioWorkspace
						preset={{
							defaultPhrase: "Highlight a word",
							defaultHighlight: "word",
							defaultAspect: "9:16",
							defaultCuts: 12,
							defaultDuration: 3.0,
							defaultTheme: "mixed",
							defaultSound: "paper",
							defaultColor: "#FFE548",
						}}
					/>
				</div>
			</section>

			<section id="examples" class="content-section">
				<div class="container">
					<p class="section-kicker">Instant Examples</p>
					<h2>Load Ready-Made Editorial Styles</h2>
					<p class="section-lead">
						Click any visual example below to load its exact phrase, paper
						palette, marker style, and highlighter tone directly into the live
						studio above.
					</p>
					<div class="card-grid-3">
						<article class="editorial-card">
							<img
								class="example-img"
								src="/img/example-finance.jpg"
								width="640"
								height="400"
								loading="lazy"
								alt="Finance newsprint text match cut frame with yellow highlight on Inflation"
							/>
							<h3>Finance &amp; News Explainer</h3>
							<p class="related-link-desc">
								Warm newsprint clippings with classic yellow marker built for
								fast economic cold opens.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Load example"
								data-example-phrase="Markets react to Inflation again."
								data-example-highlight="Inflation"
								data-example-color="#FFE548"
								data-example-theme="newsprint"
								data-example-marker="highlighter"
								aria-label="Load finance newsprint example"
							/>
						</article>

						<article class="editorial-card">
							<img
								class="example-img"
								src="/img/example-ai.jpg"
								width="640"
								height="400"
								loading="lazy"
								alt="Clean broadsheet highlight frame with sky blue marker on AI"
							/>
							<h3>Tech Essay &amp; AI Breakdown</h3>
							<p class="related-link-desc">
								Crisp clean broadsheet pages with sky blue highlighting tailored
								for YouTube explainers.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Load example"
								data-example-phrase="The shift in AI today."
								data-example-highlight="AI"
								data-example-color="#60A5FA"
								data-example-theme="book"
								data-example-marker="highlighter"
								aria-label="Load tech AI essay example"
							/>
						</article>

						<article class="editorial-card">
							<img
								class="example-img"
								src="/img/example-crime.jpg"
								width="640"
								height="400"
								loading="lazy"
								alt="Vintage archive paper frame with hand-drawn red circle around Secret"
							/>
							<h3>True Crime &amp; Archive Hook</h3>
							<p class="related-link-desc">
								Aged archival paper with a hand-drawn red pen circle designed
								for investigative reels and shorts.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Load example"
								data-example-phrase="Inside the Secret archive."
								data-example-highlight="Secret"
								data-example-color="#FF6B5B"
								data-example-theme="vintage"
								data-example-marker="circle"
								aria-label="Load true crime archive example"
							/>
						</article>
					</div>
				</div>
			</section>

			<section id="how" class="content-section">
				<div class="container">
					<p class="section-kicker">Three-Step Workflow</p>
					<h2>How to Make a Text Match Cut in Under 30 Seconds</h2>
					<p class="section-lead">
						Building a newspaper clipping text match cut manually in After
						Effects or Premiere Pro requires aligning dozens of masked layers.
						Here every cut locks optically around your focal word automatically.
					</p>
					<figure class="showcase-figure">
						<img
							src="/img/showcase-matchcut.jpg"
							width="1200"
							height="675"
							loading="lazy"
							alt="Full HD browser-rendered text match cut editorial newspaper highlight frame"
						/>
						<figcaption>
							Every frame aligns your highlighted anchor dead-center while paper
							grain, mastheads, column rules, and typefaces cycle at up to 60
							fps.
						</figcaption>
					</figure>
					<div class="card-grid-3">
						<article class="editorial-card">
							<span class="step-num">STEP 01</span>
							<h3>Type Your Phrase or Multi-Line Hook</h3>
							<p class="related-link-desc">
								Enter a short phrase—or toggle Multi-line script to chain up to
								six sequential beats into one continuous opening hook.
							</p>
						</article>
						<article class="editorial-card">
							<span class="step-num">STEP 02</span>
							<h3>Highlight a Word &amp; Pick a Style</h3>
							<p class="related-link-desc">
								Tap any word pill (supports English, Chinese, Japanese, Korean,
								and European scripts) and switch between Vox Newsroom, Red
								Circle, Redacted Bar, or Dark Thriller.
							</p>
						</article>
						<article class="editorial-card">
							<span class="step-num">STEP 03</span>
							<h3>Pick Aspect &amp; Export Clean MP4</h3>
							<p class="related-link-desc">
								Switch 9:16, 1:1, or 16:9 directly above the live preview,
								toggle Safe Zone on vertical clips, and download clean 1080p or
								4K MP4 straight from your browser.
							</p>
						</article>
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Technical Craft &amp; Editing Guide</p>
					<h2>Why Editors Choose a Pure Browser Text Match Cut Tool</h2>
					<div class="prose-columns">
						<div class="prose-block">
							<h3>Deterministic Rendering Without Cloud Queues</h3>
							<p>
								Traditional web video tools upload your script to remote render
								queues, require account signup, or gate HD downloads behind a
								watermark or forced video ad. {BRAND_NAME} runs a local Canvas
								2D and WebCodecs pipeline directly on your hardware. Every frame
								of your text match cut is composed individually at 30 or 60 fps
								with optical tilt-shift depth of field so 1080p and 4K clips
								match your live preview 1:1.
							</p>
							<h3>Multilingual Print &amp; Custom Source Copy</h3>
							<p>
								Believable editorial cuts depend on realistic surrounding print.
								On Auto mode, the generator detects English, Chinese, Japanese,
								Korean, Spanish, French, German, Portuguese, Italian, and
								Indonesian scripts and fills surrounding columns with matching
								mastheads, bylines, and journalism lines. Need exact lines from
								an earnings release or essay? Open Pro &amp; Editor Settings and
								paste your own sentences.
							</p>
						</div>
						<div class="prose-block">
							<h3>Practical Pacing &amp; Overlay Tips</h3>
							<ul>
								<li>
									<strong>Lead in second one:</strong> Open your Reel or essay
									with a 1.5–3.0 second highlight sequence to establish visual
									authority before your narration finishes its first line.
								</li>
								<li>
									<strong>Match rhythm to format:</strong> Choose Viral (12
									cuts/s) for TikTok and Shorts hooks, or Slow (6 cuts/s) for
									widescreen YouTube documentary essays.
								</li>
								<li>
									<strong>Blend over footage cleanly:</strong> Open Pro &amp;
									Editor Settings and switch Export backdrop to Green Screen or
									Pure White (Multiply) to composite directly over B-roll in
									CapCut, Premiere Pro, or DaVinci Resolve.
								</li>
								<li>
									<strong>Grab a matching cover image:</strong> Right after
									exporting, click Save Cover PNG to download a full-resolution
									editorial still for your video thumbnail.
								</li>
							</ul>
						</div>
					</div>

					<div style="margin-top:24px" class="spec-table-wrap">
						<table class="spec-table">
							<thead>
								<tr>
									<th>Export Mode</th>
									<th>Recommended Use</th>
									<th>Editor Compatibility</th>
								</tr>
							</thead>
							<tbody>
								<tr>
									<td>
										<strong>MP4 (1080p / 4K · H.264 + AAC)</strong>
									</td>
									<td>
										Default choice for TikTok hooks, YouTube essays, and client
										edits with synchronized cut sound effects
									</td>
									<td>
										TikTok, Reels, Shorts, CapCut, Premiere Pro, DaVinci
										Resolve, Final Cut Pro, iOS &amp; Android
									</td>
								</tr>
								<tr>
									<td>
										<strong>Green Screen (#00FF00)</strong>
									</td>
									<td>
										One-click chroma keying to float highlighted newspaper
										callouts over talking-head footage
									</td>
									<td>
										Chroma Key in CapCut, Premiere Pro, After Effects, and
										DaVinci Resolve
									</td>
								</tr>
								<tr>
									<td>
										<strong>Pure White (Multiply)</strong>
									</td>
									<td>
										Clean ink-on-footage compositing with zero green spill using
										Multiply blend mode
									</td>
									<td>
										Multiply Blend Mode in CapCut, Premiere, Final Cut, and
										Resolve
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Dedicated Studio Workflows</p>
					<h2>Explore Focused Editing Workflows</h2>
					<p class="section-lead">
						Open a specialized workspace pre-tuned for documentary pacing,
						short-form scene bridges, or classic newspaper highlight reveals.
					</p>
					<div class="card-grid-3">
						<article class="related-card">
							<a href="/match-cut-edit" class="related-card-link">
								Match Cut Edit
							</a>
							<p class="related-link-desc">
								Widescreen 16:9 documentary pacing with vintage archival paper,
								24/30 fps cinema rhythm, and camera shutter audio.
							</p>
						</article>
						<article class="related-card">
							<a href="/match-cut-transition" class="related-card-link">
								Match Cut Transition
							</a>
							<p class="related-link-desc">
								Tight 1.5-second vertical bridge clips at 16 cuts/s built to
								connect talking-head scenes in CapCut and Premiere.
							</p>
						</article>
						<article class="related-card">
							<a href="/newspaper-highlight-effect" class="related-card-link">
								Newspaper Highlight Effect
							</a>
							<p class="related-link-desc">
								Classic broadsheet front-page highlight and hand-drawn red
								circle callouts tailored for investigative explainers.
							</p>
						</article>
					</div>
				</div>
			</section>

			<section id="faq" class="content-section">
				<div class="container">
					<p class="section-kicker">Questions Answered</p>
					<h2>Text Match Cut FAQ</h2>
					<div class="faq-list">
						{FAQ_ITEMS.map((item, idx) => (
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
