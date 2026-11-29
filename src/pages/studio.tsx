import { LANGUAGE_LABELS } from "../client/corpus.ts";
import { SOUND_LABELS, type SoundType } from "../client/sfx.ts";

export interface StudioPreset {
	defaultPhrase: string;
	defaultHighlight: string;
	defaultAspect: "9:16" | "1:1" | "16:9";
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
					{/* 1. Primary Input & Tap-to-Highlight Word Pills */}
					<div id="single-input-wrap" class="field-group">
						<div class="field-label-row">
							<label for="phrase-input">Phrase to animate</label>
							<div class="label-actions">
								<span id="char-count" class="preview-meta">
									{preset.defaultPhrase.length}/40
								</span>
								<button
									type="button"
									id="btn-mode-sequence"
									class="link-toggle"
								>
									+ Multi-line script
								</button>
							</div>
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
						<div class="word-pills-row">
							<span class="pills-caption">Highlight:</span>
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
					</div>

					{/* Optional Multi-Beat Sequence Mode (Progressive Disclosure) */}
					<div
						id="sequence-input-wrap"
						class="field-group"
						style="display:none"
					>
						<div class="field-label-row">
							<label for="sequence-lines">
								Multi-line hook (wrap *word* to highlight)
							</label>
							<div class="label-actions">
								<span id="seq-line-count" class="preview-meta">
									3/6 lines
								</span>
								<button
									type="button"
									id="btn-mode-single"
									class="link-toggle"
								>
									← Single phrase
								</button>
							</div>
						</div>
						<textarea
							id="sequence-lines"
							class="custom-bg-textarea"
							rows={3}
							placeholder={"They said *AI*\nwould *change*\n*everything*"}
						/>
						<span id="seq-limit-hint" class="field-hint" style="display:none">
							Only the first 6 lines are included in the clip.
						</span>
					</div>

					{/* 2. Four Pure Editorial Styles */}
					<div class="field-group">
						<div class="field-label-row">
							<span>Editorial style</span>
						</div>
						<div
							class="preset-strip"
							role="group"
							aria-label="Editorial visual styles"
						>
							<button
								type="button"
								class="preset-chip"
								data-style-preset="vox"
							>
								Vox Newsroom
							</button>
							<button
								type="button"
								class="preset-chip"
								data-style-preset="crime"
							>
								Red Circle
							</button>
							<button
								type="button"
								class="preset-chip"
								data-style-preset="redacted"
							>
								Redacted Bar
							</button>
							<button
								type="button"
								class="preset-chip"
								data-style-preset="thriller"
							>
								Dark Thriller
							</button>
						</div>
					</div>

					{/* 3. Ink Color + Cut Speed (Compact 2-Column Row) */}
					<div class="control-grid-2">
						<div class="field-group">
							<div class="field-label-row">
								<span>Highlighter ink</span>
							</div>
							<div
								class="swatch-row"
								role="group"
								aria-label="Highlighter ink color"
							>
								{[
									{ hex: "#FFE548", label: "Classic yellow highlighter" },
									{ hex: "#FF6B5B", label: "Editorial coral red ink" },
									{ hex: "#4ADE80", label: "Mint green highlighter" },
									{ hex: "#60A5FA", label: "Sky blue highlighter" },
									{ hex: "#141311", label: "High-contrast black ink" },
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

						<div class="field-group">
							<div class="field-label-row">
								<label for="range-cuts">Cut speed</label>
								<span id="val-cuts" class="range-val">
									{preset.defaultCuts} cuts/s
								</span>
							</div>
							<div class="speed-pills" role="group" aria-label="Cut speed presets">
								<button type="button" class="bpm-chip" data-speed-cuts="6">
									Slow 6/s
								</button>
								<button
									type="button"
									class="bpm-chip active"
									data-speed-cuts="12"
								>
									Viral 12/s
								</button>
								<button type="button" class="bpm-chip" data-speed-cuts="16">
									Fast 16/s
								</button>
							</div>
							<input
								id="range-cuts"
								type="range"
								min="4"
								max="20"
								step="1"
								value={String(preset.defaultCuts)}
							/>
						</div>
					</div>

					{/* 4. Collapsed Pro / Editor Settings */}
					<details class="advanced-panel">
						<summary>
							<span>Pro &amp; Editor Settings (4K, Green Screen, SFX, Custom Text)</span>
							<span>▾</span>
						</summary>
						<div class="advanced-body">
							<div class="control-grid-2">
								<div class="field-group">
									<div class="field-label-row">
										<label for="select-bgmode">Export backdrop</label>
									</div>
									<select id="select-bgmode" class="studio-select">
										<option value="paper">Editorial Paper</option>
										<option value="greenscreen">Green Screen (#00FF00)</option>
										<option value="white">Pure White (Multiply)</option>
									</select>
								</div>

								<div class="field-group">
									<div class="field-label-row">
										<label for="select-marker">Marker style</label>
									</div>
									<select id="select-marker" class="studio-select">
										<option value="highlighter">Highlighter Marker</option>
										<option value="circle">Hand-Drawn Circle</option>
										<option value="redacted">Redacted Bar</option>
										<option value="underline">Double Underline</option>
									</select>
								</div>
							</div>

							<div class="control-grid-2">
								<div class="field-group">
									<div class="field-label-row">
										<label for="select-paper">Paper texture</label>
										<span id="paper-mode-note" class="field-hint-inline" style="display:none">
											Paper mode only
										</span>
									</div>
									<select id="select-paper" class="studio-select">
										<option
											value="mixed"
											selected={preset.defaultTheme === "mixed"}
										>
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
										<option
											value="book"
											selected={preset.defaultTheme === "book"}
										>
											Clean Book Print
										</option>
										<option
											value="dark"
											selected={preset.defaultTheme === "dark"}
										>
											Dark Ink Charcoal
										</option>
									</select>
								</div>

								<div class="field-group">
									<div class="field-label-row">
										<label for="select-sound">Sound effect</label>
									</div>
									<select id="select-sound" class="studio-select">
										{Object.entries(SOUND_LABELS).map(([code, label]) => (
											<option
												key={code}
												value={code}
												selected={code === sound}
											>
												{label}
											</option>
										))}
									</select>
								</div>
							</div>

							<div class="control-grid-2">
								<div class="field-group">
									<div class="field-label-row">
										<span>Resolution</span>
									</div>
									<div
										class="segmented segmented-2"
										role="group"
										aria-label="Export resolution"
									>
										<button
											type="button"
											class="seg-btn active"
											data-res="1080p"
										>
											1080p HD
										</button>
										<button type="button" class="seg-btn" data-res="4K">
											4K Ultra
										</button>
									</div>
								</div>

								<div class="field-group">
									<div class="field-label-row">
										<span>Frame rate</span>
									</div>
									<div
										class="segmented segmented-2"
										role="group"
										aria-label="Frame rate"
									>
										<button
											type="button"
											class="seg-btn active"
											data-fps="30"
										>
											30 fps
										</button>
										<button type="button" class="seg-btn" data-fps="60">
											60 fps
										</button>
									</div>
								</div>
							</div>

							<div class="control-grid-3">
								<div class="range-row">
									<div class="range-head">
										<label for="range-duration">Duration</label>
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
										<label for="range-zoom">Zoom</label>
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

								<div class="range-row">
									<div class="range-head">
										<label for="range-blur">Depth blur</label>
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
							</div>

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
									<label for="custom-bg">Custom background text (optional)</label>
								</div>
								<textarea
									id="custom-bg"
									class="custom-bg-textarea"
									placeholder="Paste sentences in any language to replace the generated newspaper columns."
								/>
							</div>
						</div>
					</details>

					{/* 5. Single Hero Primary Download CTA */}
					<div class="action-bar">
						<button type="button" id="btn-download" class="btn-primary">
							Download Free MP4 (1080p · No Watermark)
						</button>
						<button
							type="button"
							id="btn-cancel-export"
							class="btn-secondary btn-danger"
							style="display:none"
						>
							Cancel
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
						<button
							type="button"
							id="post-copy-link"
							class="bpm-chip bpm-chip-accent"
						>
							Copy Share Link
						</button>
					</div>
				</div>

				{/* Sticky Architectural Light Preview Stage */}
				<div class="preview-stage">
					<div class="preview-top-bar">
						<div
							class="aspect-pills"
							role="group"
							aria-label="Aspect ratio"
						>
							{(["9:16", "1:1", "16:9"] as const).map((ar) => (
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
						<div class="preview-controls-inline">
							<button
								type="button"
								id="btn-regenerate"
								class="seg-btn"
								title="Shuffle newspaper layouts and typography"
							>
								↻ Shuffle
							</button>
							<button
								type="button"
								id="btn-safe-zone"
								class="seg-btn"
								title="Preview TikTok & Reels UI safe zone"
								style={preset.defaultAspect === "9:16" ? "" : "display:none"}
							>
								Safe Zone
							</button>
						</div>
					</div>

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
							{preset.defaultAspect} · 1080p · 30 fps · {preset.defaultCuts}{" "}
							cuts/s
						</span>
						<div class="preview-controls-inline">
							<button type="button" id="btn-play-pause" class="seg-btn">
								Pause
							</button>
							<button type="button" id="btn-preview-sound" class="seg-btn">
								SFX: Off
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
