import { LANGUAGE_LABELS } from "../client/corpus.ts";
import { SOUND_LABELS, type SoundType } from "../client/sfx.ts";

export interface StudioPreset {
	defaultPhrase: string;
	defaultHighlight: string;
	defaultAspect: "9:16" | "4:5" | "1:1" | "16:9";
	defaultCuts: number;
	defaultDuration?: number;
	defaultTheme: "mixed" | "newsprint" | "vintage" | "book" | "dark";
	defaultSound?: SoundType;
	defaultColor?: string;
}

function getSsrCanvasDims(aspect: StudioPreset["defaultAspect"]): {
	w: number;
	h: number;
} {
	if (aspect === "4:5") return { w: 480, h: 600 };
	if (aspect === "1:1") return { w: 600, h: 600 };
	if (aspect === "16:9") return { w: 800, h: 450 };
	return { w: 450, h: 800 };
}

export function StudioWorkspace({ preset }: { preset: StudioPreset }) {
	const dims = getSsrCanvasDims(preset.defaultAspect);
	const duration = preset.defaultDuration ?? 3.0;
	const sound = preset.defaultSound ?? "paper";
	const color = preset.defaultColor ?? "#FFE548";
	const ssrWords = preset.defaultPhrase.trim().split(/\s+/).filter(Boolean);

	return (
		<>
			<div
				id="studio-root"
				class="studio-shell"
				data-default-phrase={preset.defaultPhrase}
				data-default-highlight={preset.defaultHighlight}
				data-default-aspect={preset.defaultAspect}
				data-default-cuts={String(preset.defaultCuts)}
				data-default-duration={String(duration)}
				data-default-theme={preset.defaultTheme}
				data-default-sound={sound}
				data-default-color={color}
			>
				<div class="studio-controls">
					{/* One-Click Style Presets + Mode Switch */}
					<div class="field-group">
						<div class="field-label-row">
							<span>Style preset</span>
							<div class="mode-tabs" role="tablist" aria-label="Editor mode">
								<button
									type="button"
									class="mode-tab active"
									data-mode="single"
								>
									Single Phrase
								</button>
								<button
									type="button"
									class="mode-tab"
									data-mode="sequence"
								>
									Multi-Beat Hook
								</button>
							</div>
						</div>
						<div class="preset-strip" role="group" aria-label="Visual style presets">
							<button type="button" class="preset-chip" data-style-preset="vox">
								Vox Newsroom
							</button>
							<button type="button" class="preset-chip" data-style-preset="crime">
								Red Circle
							</button>
							<button type="button" class="preset-chip" data-style-preset="redacted">
								Redacted Bar
							</button>
							<button type="button" class="preset-chip" data-style-preset="thriller">
								Dark Thriller
							</button>
							<button type="button" class="preset-chip" data-style-preset="overlay">
								White Multiply
							</button>
							<button type="button" class="preset-chip" data-style-preset="greenscreen">
								Green Screen
							</button>
						</div>
					</div>

					{/* Single Phrase Mode */}
					<div id="single-input-wrap" class="field-group">
						<div class="field-label-row">
							<label for="phrase-input">Phrase to animate</label>
							<span id="char-count" class="preview-meta">
								{preset.defaultPhrase.length}/40
							</span>
						</div>
						<div class="phrase-input-wrap">
							<input
								id="phrase-input"
								class="phrase-input"
								type="text"
								maxlength={40}
								value={preset.defaultPhrase}
								placeholder="Type a short phrase..."
								autocomplete="off"
							/>
							<span
								class="kbd-hint"
								title="Press / to focus input"
								aria-hidden="true"
							>
								/
							</span>
						</div>
						<div class="field-label-row" style="margin-top:4px">
							<span>Focal anchor word</span>
							<span>Tap a word to highlight</span>
						</div>
						<div
							id="word-pills"
							class="word-pills"
							role="group"
							aria-label="Select highlighted word"
						>
							{ssrWords.length > 1 && (
								<button type="button" class="word-pill">
									All words
								</button>
							)}
							{ssrWords.map((w, idx) => (
								<button
									key={idx}
									type="button"
									class={`word-pill${w.toLowerCase() === preset.defaultHighlight.toLowerCase() ? " active" : ""}`}
								>
									{w}
								</button>
							))}
						</div>
					</div>

					{/* Multi-Beat Sequence Mode */}
					<div id="sequence-input-wrap" class="field-group" style="display:none">
						<div class="field-label-row">
							<label for="sequence-lines">Multi-beat hook lines (2–6 lines)</label>
							<span>Wrap *word* to pin</span>
						</div>
						<textarea
							id="sequence-lines"
							class="custom-bg-textarea"
							rows={3}
							placeholder={"They said *AI*\nwould *change*\n*everything*"}
						/>
					</div>

					{/* Exposed Pacing & Tap BPM Bar */}
					<div class="pacing-bar">
						<div class="range-head">
							<label for="range-cuts">Cut speed</label>
							<span id="val-cuts" class="range-val">
								{preset.defaultCuts} cuts/s
							</span>
						</div>
						<input
							id="range-cuts"
							type="range"
							min="2"
							max="24"
							step="1"
							value={String(preset.defaultCuts)}
						/>
						<div class="bpm-chips">
							<button
								type="button"
								id="btn-tap-tempo"
								class="bpm-chip bpm-chip-accent"
							>
								Tap BPM
							</button>
							<button type="button" class="bpm-chip" data-bpm-cuts="4">
								120 BPM (4/s)
							</button>
							<button type="button" class="bpm-chip" data-bpm-cuts="8">
								Fast (8/s)
							</button>
							<button type="button" class="bpm-chip" data-bpm-cuts="12">
								Viral (12/s)
							</button>
							<button type="button" class="bpm-chip" data-bpm-cuts="16">
								Turbo (16/s)
							</button>
						</div>
					</div>

					<div class="control-grid-2">
						<div class="field-group">
							<div class="field-label-row">
								<span>Aspect ratio</span>
							</div>
							<div
								class="segmented segmented-4"
								role="group"
								aria-label="Aspect ratio"
							>
								{(["9:16", "4:5", "1:1", "16:9"] as const).map((ar) => (
									<button
										key={ar}
										type="button"
										class={`seg-btn${preset.defaultAspect === ar ? " active" : ""}`}
										data-aspect={ar}
									>
										{ar}
									</button>
								))}
							</div>
						</div>

						<div class="field-group">
							<div class="field-label-row">
								<span>Resolution</span>
							</div>
							<div
								class="segmented segmented-4"
								role="group"
								aria-label="Resolution"
							>
								{(["720p", "1080p", "2K", "4K"] as const).map((res) => (
									<button
										key={res}
										type="button"
										class={`seg-btn${res === "1080p" ? " active" : ""}`}
										data-res={res}
									>
										{res}
									</button>
								))}
							</div>
						</div>
					</div>

					<div class="control-grid-2">
						<div class="field-group">
							<div class="field-label-row">
								<span>Frame rate</span>
							</div>
							<div class="segmented" role="group" aria-label="Frame rate">
								<button type="button" class="seg-btn" data-fps="24">
									24 fps
								</button>
								<button type="button" class="seg-btn active" data-fps="30">
									30 fps
								</button>
								<button type="button" class="seg-btn" data-fps="60">
									60 fps
								</button>
							</div>
						</div>

						<div class="field-group">
							<div class="field-label-row">
								<span>Highlighter ink</span>
							</div>
							<div
								class="swatch-row"
								role="group"
								aria-label="Highlighter color"
							>
								{[
									{ hex: "#FFE548", label: "Classic yellow highlighter" },
									{ hex: "#FF6B5B", label: "Editorial coral red highlighter" },
									{ hex: "#4ADE80", label: "Mint green highlighter" },
									{ hex: "#60A5FA", label: "Sky blue highlighter" },
									{ hex: "#141311", label: "High-contrast invert highlight" },
								].map((sw) => (
									<button
										key={sw.hex}
										type="button"
										class={`color-swatch${sw.hex.toLowerCase() === color.toLowerCase() ? " active" : ""}`}
										data-color={sw.hex}
										style={`background:${sw.hex}`}
										aria-label={sw.label}
									/>
								))}
							</div>
						</div>
					</div>

					<div class="control-grid-2">
						<div class="field-group">
							<div class="field-label-row">
								<label for="select-paper">Paper style</label>
							</div>
							<select id="select-paper" class="studio-select">
								<option value="mixed" selected={preset.defaultTheme === "mixed"}>
									Mixed Editorial Papers
								</option>
								<option
									value="newsprint"
									selected={preset.defaultTheme === "newsprint"}
								>
									Classic Newsprint
								</option>
								<option
									value="vintage"
									selected={preset.defaultTheme === "vintage"}
								>
									Aged Archive Paper
								</option>
								<option value="book" selected={preset.defaultTheme === "book"}>
									Clean Book Print
								</option>
								<option value="dark" selected={preset.defaultTheme === "dark"}>
									Dark Ink Charcoal
								</option>
							</select>
						</div>

						<div class="field-group">
							<div class="field-label-row">
								<label for="select-sound">Sound effect</label>
							</div>
							<div class="select-row">
								<select id="select-sound" class="studio-select">
									{Object.entries(SOUND_LABELS).map(([code, label]) => (
										<option key={code} value={code} selected={code === sound}>
											{label}
										</option>
									))}
								</select>
								<button
									type="button"
									id="btn-sfx-preview"
									class="icon-btn"
									title="Preview sound effect"
									aria-label="Preview sound effect"
								>
									♪
								</button>
							</div>
						</div>
					</div>

					<details class="advanced-panel">
						<summary>
							<span>More options (Marker, Green Screen, Language, Format)</span>
							<span>▾</span>
						</summary>
						<div class="advanced-body">
							<div class="control-grid-2">
								<div class="field-group">
									<div class="field-label-row">
										<label for="select-marker">Marker style</label>
									</div>
									<select id="select-marker" class="studio-select">
										<option value="highlighter">Highlighter Marker</option>
										<option value="circle">Hand-Drawn Circle</option>
										<option value="redacted">Redacted Invert Bar</option>
										<option value="underline">Double Underline</option>
									</select>
								</div>

								<div class="field-group">
									<div class="field-label-row">
										<label for="select-bgmode">Background mode</label>
									</div>
									<select id="select-bgmode" class="studio-select">
										<option value="paper">Editorial Paper</option>
										<option value="greenscreen">Green Screen (#00FF00)</option>
										<option value="white">Pure White (Multiply)</option>
									</select>
								</div>
							</div>

							<div class="control-grid-2">
								<div class="field-group">
									<div class="field-label-row">
										<label for="select-lang">Newspaper language</label>
									</div>
									<select id="select-lang" class="studio-select">
										{Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
											<option key={code} value={code}>
												{label}
											</option>
										))}
									</select>
								</div>

								<div class="field-group">
									<div class="field-label-row">
										<label for="select-format">Export format</label>
									</div>
									<select id="select-format" class="studio-select">
										<option value="mp4">MP4 (H.264) — Default</option>
										<option value="webm-vp9">WebM (VP9)</option>
										<option value="webm-vp8">WebM (VP8)</option>
									</select>
								</div>
							</div>

							<div class="control-grid-2">
								<div class="range-row">
									<div class="range-head">
										<label for="range-duration">Clip duration</label>
										<span id="val-duration" class="range-val">
											{duration.toFixed(1)}s
										</span>
									</div>
									<input
										id="range-duration"
										type="range"
										min="1.5"
										max="6.0"
										step="0.5"
										value={String(duration)}
									/>
								</div>

								<div class="range-row">
									<div class="range-head">
										<label for="range-zoom">Zoom push-in</label>
										<span id="val-zoom" class="range-val">
											1.35×
										</span>
									</div>
									<input
										id="range-zoom"
										type="range"
										min="1.0"
										max="2.0"
										step="0.05"
										value="1.35"
									/>
								</div>
							</div>

							<div class="range-row">
								<div class="range-head">
									<label for="range-blur">Background depth blur</label>
									<span id="val-blur" class="range-val">
										0.8×
									</span>
								</div>
								<input
									id="range-blur"
									type="range"
									min="0"
									max="2.0"
									step="0.1"
									value="0.8"
								/>
							</div>

							<label class="toggle-label">
								<input id="toggle-rgb" type="checkbox" />
								<span>Subtle RGB Chromatic Split on focal word</span>
							</label>

							<div class="field-group">
								<div class="field-label-row">
									<label for="custom-bg">Custom background text (optional)</label>
								</div>
								<textarea
									id="custom-bg"
									class="custom-bg-textarea"
									placeholder="Paste a few sentences in any language to replace the generated newspaper lines."
								/>
							</div>
						</div>
					</details>

					<div class="action-bar">
						<button type="button" id="btn-download" class="btn-primary">
							Download Free MP4 (No Watermark)
						</button>
						<button
							type="button"
							id="btn-cancel-export"
							class="btn-secondary btn-danger"
							style="display:none"
						>
							Cancel
						</button>
						<button type="button" id="btn-regenerate" class="btn-secondary">
							Shuffle
						</button>
						<button type="button" id="btn-copy-preset" class="btn-secondary">
							Copy Link
						</button>
					</div>

					<div id="progress-wrap" class="progress-wrap" aria-live="polite">
						<div class="progress-bar-bg">
							<div id="progress-fill" class="progress-bar-fill" />
						</div>
						<span id="progress-text" class="progress-text">
							Ready to export...
						</span>
					</div>

					<div id="post-export-bar" class="post-export-bar">
						<strong>Exported!</strong>
						<button type="button" id="post-cover-png" class="bpm-chip">
							Save Cover PNG
						</button>
						<button type="button" id="post-switch-169" class="bpm-chip">
							Flip 16:9 / 9:16
						</button>
						<button type="button" id="post-greenscreen" class="bpm-chip">
							Toggle Green Screen
						</button>
						<button type="button" id="post-copy-link" class="bpm-chip bpm-chip-accent">
							Copy Preset Link
						</button>
					</div>
				</div>

				<div class="preview-stage">
					<div class="canvas-frame">
						<canvas
							id="preview-canvas"
							width={String(dims.w)}
							height={String(dims.h)}
							style={`aspect-ratio:${dims.w} / ${dims.h}`}
							aria-label="Live text match cut animation preview"
						/>
					</div>
					<div class="preview-toolbar">
						<span id="preview-meta" class="preview-meta">
							{preset.defaultAspect} · 1080p · 30 fps · {preset.defaultCuts} cuts/s
						</span>
						<div class="preview-controls-inline">
							<button type="button" id="btn-play-pause" class="seg-btn">
								Pause
							</button>
							<button type="button" id="btn-preview-sound" class="seg-btn">
								SFX: Off
							</button>
							<button
								type="button"
								id="btn-safe-zone"
								class="seg-btn"
								style={preset.defaultAspect === "9:16" ? "" : "display:none"}
							>
								Safe Zone
							</button>
						</div>
					</div>
				</div>
			</div>

			<section id="recent-strip" class="recent-strip" aria-label="Recent exports">
				<div class="recent-header">
					<span>Recent Exports (Saved Locally in Your Browser)</span>
				</div>
				<div id="recent-grid" class="recent-grid" />
			</section>
		</>
	);
}
