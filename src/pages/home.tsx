import { PageLayout } from "./layout.tsx";
import { StudioWorkspace } from "./studio.tsx";

const FAQ_ITEMS = [
	{
		q: "What is a text match cut?",
		a: "A text match cut is a fast editorial video effect where one highlighted word or short phrase stays locked at the optical center of the frame while dozens of newspaper clippings, book pages, and fonts flash rapidly behind it. Because the eye tracks a single stationary anchor, viewers read the focal phrase instantly even at 12 cuts per second.",
	},
	{
		q: "Is this text match cut tool completely free with no watermark?",
		a: "Yes. You can create, preview, and download every text match cut video in 720p, 1080p, 2K, or 4K at up to 60 fps with zero watermark, no account signup, and no mandatory video ads before export.",
	},
	{
		q: "Does my text or exported video get uploaded to a server?",
		a: "Never. Every frame, paper texture, highlighter stroke, and procedural sound effect is rendered locally inside your browser using HTML5 Canvas, Web Audio, and WebCodecs. Your script never leaves your device.",
	},
	{
		q: "Which video format should I download for CapCut, Premiere Pro, or TikTok?",
		a: "Keep the default MP4 (H.264) option for TikTok, Instagram Reels, YouTube Shorts, CapCut, Adobe Premiere Pro, DaVinci Resolve, and Final Cut Pro. If your browser does not support WebCodecs MP4 encoding, the tool automatically falls back to crisp WebM so your download always completes.",
	},
	{
		q: "How do I sync a text match cut to music BPM?",
		a: "Divide your song's BPM by 30 for two cuts per beat, or divide BPM by 60 for one cut per beat. For example, a 120 BPM track pairs cleanly with 4 cuts per second (two cuts per beat) or 8 cuts per second for a rapid opening hook.",
	},
	{
		q: "Can I make a text match cut in Chinese, Japanese, Korean, or Spanish?",
		a: "Yes. On Auto language mode, the engine detects CJK, Japanese Kana, Korean Hangul, and Latin scripts automatically and generates matching editorial paper lines. You can also select Spanish, Portuguese, French, German, Italian, Indonesian, Chinese, Japanese, or Korean manually—or paste your own background sentences under Advanced controls.",
	},
	{
		q: "Why does the clip export smoothly even at 4K 60 fps?",
		a: "Instead of screen-recording a live animation that stutters on slower laptops, our MP4 exporter renders each frame deterministically one at a time at a strict constant frame rate. Larger resolutions take a few extra seconds, but every exported frame stays sharp and evenly spaced.",
	},
	{
		q: "Can I use these text match cut clips in monetized YouTube or client videos?",
		a: "Yes. All paper textures, procedural layouts, and synthesized cut sound effects are generated algorithmically in your browser with no copyrighted stock footage or third-party audio samples, making every download safe for commercial and monetized channels.",
	},
];

export function HomePage({ origin }: { origin: string }) {
	const jsonLd = [
		{
			"@context": "https://schema.org",
			"@type": "WebApplication",
			name: "MatchCutLab — Text Match Cut Video Generator",
			url: `${origin}/`,
			applicationCategory: "MultimediaApplication",
			operatingSystem: "Any (Web Browser)",
			offers: {
				"@type": "Offer",
				price: "0",
				priceCurrency: "USD",
			},
			description:
				"Free browser-based text match cut generator for newspaper highlight animations, documentary hooks, and 4K 60fps MP4 exports with no watermark.",
		},
		{
			"@context": "https://schema.org",
			"@type": "HowTo",
			name: "How to Make a Text Match Cut Video Online",
			step: [
				{
					"@type": "HowToStep",
					name: "Type your phrase",
					text: "Enter a short headline or hook up to 40 characters into the live editor.",
				},
				{
					"@type": "HowToStep",
					name: "Select the focal anchor word",
					text: "Click any word pill to lock the highlighter stroke onto your focal anchor word across every cut.",
				},
				{
					"@type": "HowToStep",
					name: "Tune pacing and download",
					text: "Pick 9:16, 1:1, or 16:9, choose paper style and cut sound effects, and export a watermark-free MP4 in seconds.",
				},
			],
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
				title: "Text Match Cut — Free Online Video Generator | MatchCutLab",
				description:
					"Create a free text match cut video online in your browser. Highlight a word, customize paper style and sound effects, and export 4K 60fps MP4 with no watermark.",
				path: "/",
				origin,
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
							Free <span class="hl-mark">Text Match Cut</span> Video Generator
						</h1>
						<p class="hero-subtitle">
							Create a newspaper-style text match cut right in your browser.
							Highlight a word, preview live at 60 fps, and export HD or 4K MP4
							with zero watermark.
						</p>
					</div>

					<StudioWorkspace
						preset={{
							defaultPhrase: "Highlight a word",
							defaultHighlight: "word",
							defaultAspect: "9:16",
							defaultCuts: 12,
							defaultTheme: "mixed",
						}}
					/>
				</div>
			</section>

			<section id="examples" class="content-section">
				<div class="container">
					<p class="section-kicker">Instant Examples</p>
					<h2>Load Ready-Made Text Match Cut Prompts</h2>
					<p class="section-lead">
						Click any editorial example below to load its focal word, paper
						palette, and highlighter tone directly into the live text match cut
						studio above.
					</p>
					<div class="card-grid-3">
						<article class="editorial-card">
							<div class="example-preview-box">
								Markets react to <mark>Inflation</mark> again.
							</div>
							<h3>Finance &amp; News Explainer</h3>
							<p class="related-link-desc">
								Warm newsprint clippings paired with classic yellow marker for
								fast documentary cold opens.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Load example"
								data-example-phrase="Markets react to Inflation"
								data-example-highlight="Inflation"
								data-example-color="#FFE548"
								data-example-theme="newsprint"
								aria-label="Load finance text match cut example"
							/>
						</article>

						<article class="editorial-card">
							<div class="example-preview-box">
								The shift in <mark>Artificial Intelligence</mark>
							</div>
							<h3>Tech Essay &amp; AI Breakdown</h3>
							<p class="related-link-desc">
								Mixed broadsheet and dark archival paper cuts with crisp sky
								blue highlighting for YouTube essays.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Load example"
								data-example-phrase="The shift in AI"
								data-example-highlight="AI"
								data-example-color="#60A5FA"
								data-example-theme="mixed"
								aria-label="Load tech text match cut example"
							/>
						</article>

						<article class="editorial-card">
							<div class="example-preview-box">
								Inside the <mark>Secret</mark> archive.
							</div>
							<h3>True Crime &amp; History Hook</h3>
							<p class="related-link-desc">
								Aged vintage archive pages with coral red highlighter ink built
								for mystery reels and shorts.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Load example"
								data-example-phrase="Inside the Secret archive"
								data-example-highlight="Secret"
								data-example-color="#FF6B5B"
								data-example-theme="vintage"
								aria-label="Load history text match cut example"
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
						Effects or Premiere Pro usually takes dozens of masked layers. Here
						every cut aligns automatically around your focal anchor.
					</p>
					<div class="card-grid-3">
						<article class="editorial-card">
							<span class="step-num">STEP 01</span>
							<h3>Enter Your Hook Phrase</h3>
							<p class="related-link-desc">
								Type one to five words into the studio input. Concise phrases
								fill the frame cleanly and remain readable even during rapid
								12 cuts-per-second intros.
							</p>
						</article>
						<article class="editorial-card">
							<span class="step-num">STEP 02</span>
							<h3>Lock the Focal Anchor Word</h3>
							<p class="related-link-desc">
								Tap any word pill to pin your highlighted anchor dead-center.
								While typography, mastheads, and paper grain flash every frame,
								the viewer&apos;s eye stays effortlessly locked on your keyword.
							</p>
						</article>
						<article class="editorial-card">
							<span class="step-num">STEP 03</span>
							<h3>Pick Format &amp; Export MP4</h3>
							<p class="related-link-desc">
								Select 9:16 vertical, 1:1 square, or 16:9 widescreen, enable
								paper shuffle or shutter audio, and export a constant-frame-rate
								MP4 straight to your downloads folder.
							</p>
						</article>
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Built for Short-Form &amp; Long-Form</p>
					<h2>Export Presets for Every Text Match Cut Platform</h2>
					<p class="section-lead">
						Match your export geometry to the feed before you drop the clip into
						CapCut, Premiere Pro, or DaVinci Resolve so your highlighted word
						stays clear of platform captions and side icons.
					</p>
					<div class="card-grid-3">
						<article class="editorial-card">
							<h3>TikTok &amp; Vertical Hooks (9:16)</h3>
							<p class="related-link-desc">
								Full 1080×1920 vertical framing with centered focal typography
								safely above bottom captions. Ideal at 10–14 cuts/s for a
								scroll-stopping first second.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Apply 9:16"
								data-preset-aspect="9:16"
								data-preset-cuts="12"
								aria-label="Apply 9:16 vertical TikTok preset"
							/>
						</article>
						<article class="editorial-card">
							<h3>Instagram Feed &amp; Carousels (1:1)</h3>
							<p class="related-link-desc">
								Balanced square 1080×1080 editorial pages built for news
								roundups, LinkedIn clips, and quote reels at a readable 6–8
								cuts/s cadence.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Apply 1:1"
								data-preset-aspect="1:1"
								data-preset-cuts="8"
								aria-label="Apply 1:1 square feed preset"
							/>
						</article>
						<article class="editorial-card">
							<h3>YouTube Video Essays (16:9)</h3>
							<p class="related-link-desc">
								Widescreen 1920×1080 or 4K 24 fps film look inspired by
								documentary journalism, complete with wide newspaper column
								rules and depth blur.
							</p>
							<button
								type="button"
								class="css-cta-btn"
								data-cta="Apply 16:9"
								data-preset-aspect="16:9"
								data-preset-cuts="6"
								aria-label="Apply 16:9 YouTube widescreen preset"
							/>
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
							<h3>Frame-Accurate Rendering Without Cloud Queues</h3>
							<p>
								Traditional online editors upload your text to a remote render
								farm, force account registration, or lock HD downloads behind a
								watermark or countdown ad. MatchCutLab runs a deterministic
								Canvas 2D and WebCodecs pipeline directly on your hardware. Each
								frame of your text match cut is composed individually at 24, 30,
								or 60 fps so 2K and 4K exports stay razor sharp with zero
								dropped frames.
							</p>
							<h3>Multilingual Newspaper &amp; Custom Script Support</h3>
							<p>
								Great documentary edits depend on believable surrounding copy.
								On Auto mode, the generator reads your phrase&apos;s script and
								populates realistic journalism columns in English, Chinese,
								Japanese, Korean, Spanish, French, German, Portuguese, Italian,
								or Indonesian. Need exact quotes from a court filing, earnings
								report, or book chapter? Open Advanced controls and paste your
								own sentences so every flashing page displays your exact source
								text.
							</p>
						</div>
						<div class="prose-block">
							<h3>Practical Text Match Cut Pacing Tips</h3>
							<ul>
								<li>
									<strong>Lead in second one:</strong> Drop a 1.5–2.5 second
									text match cut at the opening beat of a video essay or Reel to
									signal editorial authority immediately.
								</li>
								<li>
									<strong>Sync cuts to music BPM:</strong> Use the formula{" "}
									<code>cuts/s = BPM ÷ 30</code> for two cuts per beat. A 120
									BPM track locks smoothly at 4 cuts/s; double it to 8 cuts/s
									for rapid montage energy.
								</li>
								<li>
									<strong>Pair zoom with subtle blur:</strong> Pushing zoom to
									1.35×–1.55× with 0.8× background blur keeps the peripheral
									columns tactile while pulling 100% attention onto your
									highlighted word.
								</li>
								<li>
									<strong>Layer procedural sound effects:</strong> Crisp paper
									shuffle or camera shutter clicks baked directly into the MP4
									audio track make rapid cuts feel physical before you even add
									background music.
								</li>
							</ul>
						</div>
					</div>

					<div style="margin-top:26px" class="spec-table-wrap">
						<table class="spec-table">
							<thead>
								<tr>
									<th>Format &amp; Setting</th>
									<th>Recommended Use</th>
									<th>Compatibility</th>
								</tr>
							</thead>
							<tbody>
								<tr>
									<td>
										<strong>MP4 (H.264)</strong>
									</td>
									<td>
										Default choice for every text match cut clip, hook, and
										client deliverable
									</td>
									<td>
										TikTok, Reels, Shorts, CapCut, Premiere Pro, DaVinci
										Resolve, Final Cut Pro, iOS &amp; Android
									</td>
								</tr>
								<tr>
									<td>
										<strong>WebM (VP9 / VP8)</strong>
									</td>
									<td>
										Lightweight web embeds and fallback for browsers without
										hardware H.264 WebCodecs
									</td>
									<td>
										Chrome, Firefox, Edge, OBS Studio, Premiere Pro (with WebM
										plugin), FFmpeg
									</td>
								</tr>
								<tr>
									<td>
										<strong>2K / 4K at 60 fps</strong>
									</td>
									<td>
										Heavy post-production punch-ins, keyframed camera shakes,
										and crisp 4K YouTube timelines
									</td>
									<td>
										All desktop NLEs; renders frame-by-frame with zero stutter
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</section>

			<section class="content-section">
				<div class="container">
					<p class="section-kicker">Focused Workflows</p>
					<h2>Explore Dedicated Text Match Cut Workflows</h2>
					<p class="section-lead">
						Need a tuned starting setup for a specific editing workflow? Open
						one of our focused studio pages below.
					</p>
					<div class="card-grid-3">
						<a href="/text-match-cut-generator" class="related-link-card">
							<span class="related-link-title">Text Match Cut Generator →</span>
							<span class="related-link-desc">
								High-speed kinetic generator preset for rapid 14 cuts/s viral
								hooks and instant MP4 export.
							</span>
						</a>
						<a href="/match-cut-edit" class="related-link-card">
							<span class="related-link-title">Match Cut Edit Studio →</span>
							<span class="related-link-desc">
								Documentary-paced 16:9 widescreen match cut edit workflow with
								BPM beat-sync guidance.
							</span>
						</a>
						<a href="/match-cut-transition" class="related-link-card">
							<span class="related-link-title">Match Cut Transition Maker →</span>
							<span class="related-link-desc">
								Short 1.5s–2.0s bridge transitions designed to connect talking
								head clips in CapCut and Premiere.
							</span>
						</a>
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
