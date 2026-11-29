import { LANGUAGE_LABELS } from "../client/corpus.ts";
import { SOUND_LABELS } from "../client/sfx.ts";

export interface StudioPreset {
	defaultPhrase: string;
	defaultHighlight: string;
	defaultAspect: "9:16" | "1:1" | "16:9";
	defaultCuts: number;
	defaultTheme: "mixed" | "newsprint" | "vintage" | "book" | "dark";
}

export function StudioWorkspace({ preset }: { preset: StudioPreset }) {
	return (
		<>
			<div
				id="studio-root"
				class="studio-shell"
				data-default-phrase={preset.defaultPhrase}
				data-default-highlight={preset.defaultHighlight}
				data-default-aspect={preset.defaultAspect}
				data-default-cuts={String(preset.defaultCuts)}
				data-default-theme={preset.defaultTheme}
			>
				<div class="studio-controls">
					<div class="field-group">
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
							<span class="kbd-hint" aria-hidden="true">
								/
							</span>
						</div>
					</div>

					<div class="field-group">
						<div class="field-label-row">
							<span>Focal anchor word</span>
							<span>Click a word to highlight</span>
						</div>
						<div id="word-pills" class="word-pills" role="group" aria-label="Select highlighted word">
							<button type="button" class="word-pill active">
								{preset.defaultHighlight}
							</button>
						</div>
					</div>

					<div class="control-grid-2">
						<div class="field-group">
							<div class="field-label-row">
								<span>Aspect ratio</span>
							</div>
							<div class="segmented" role="group" aria-label="Aspect ratio">
								<button
									type="button"
									class={`seg-btn${preset.defaultAspect === "9:16" ? " active" : ""}`}
									data-aspect="9:16"
								>
									9:16
								</button>
								<button
									type="button"
									class={`seg-btn${preset.defaultAspect === "1:1" ? " active" : ""}`}
									data-aspect="1:1"
								>
									1:1
								</button>
								<button
									type="button"
									class={`seg-btn${preset.defaultAspect === "16:9" ? " active" : ""}`}
									data-aspect="16:9"
								>
									16:9
								</button>
							</div>
						</div>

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
					</div>

					<div class="control-grid-2">
						<div class="field-group">
							<div class="field-label-row">
								<span>Resolution</span>
							</div>
							<div class="segmented" role="group" aria-label="Resolution">
								<button type="button" class="seg-btn" data-res="720p">
									720p
								</button>
								<button type="button" class="seg-btn active" data-res="1080p">
									1080p
								</button>
								<button type="button" class="seg-btn" data-res="2K">
									2K
								</button>
								<button type="button" class="seg-btn" data-res="4K">
									4K
								</button>
							</div>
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
								<label for="select-sound">Sound effect</label>
							</div>
							<div class="select-row">
								<select id="select-sound" class="studio-select">
									{Object.entries(SOUND_LABELS).map(([code, label]) => (
										<option key={code} value={code}>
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

					<div class="control-grid-2">
						<div class="field-group">
							<div class="field-label-row">
								<label for="select-paper">Paper style</label>
							</div>
							<select id="select-paper" class="studio-select">
								<option value="mixed">Mixed Editorial Papers</option>
								<option value="newsprint">Classic Newsprint</option>
								<option value="vintage">Aged Archive Paper</option>
								<option value="book">Clean Book Print</option>
								<option value="dark">Dark Ink Charcoal</option>
							</select>
						</div>

						<div class="field-group">
							<div class="field-label-row">
								<span>Highlighter ink</span>
							</div>
							<div class="swatch-row" role="group" aria-label="Highlighter color">
								<button
									type="button"
									class="color-swatch active"
									data-color="#FFE548"
									style="background:#FFE548"
									aria-label="Classic yellow highlighter"
								/>
								<button
									type="button"
									class="color-swatch"
									data-color="#FF6B5B"
									style="background:#FF6B5B"
									aria-label="Editorial coral red highlighter"
								/>
								<button
									type="button"
									class="color-swatch"
									data-color="#4ADE80"
									style="background:#4ADE80"
									aria-label="Mint green highlighter"
								/>
								<button
									type="button"
									class="color-swatch"
									data-color="#60A5FA"
									style="background:#60A5FA"
									aria-label="Sky blue highlighter"
								/>
								<button
									type="button"
									class="color-swatch"
									data-color="#141311"
									style="background:#141311"
									aria-label="Inverted ink black highlight"
								/>
							</div>
						</div>
					</div>

					<details class="advanced-panel">
						<summary>
							<span>Advanced pacing &amp; paper controls</span>
							<span>▾</span>
						</summary>
						<div class="advanced-body">
							<div class="range-row">
								<div class="range-head">
									<label for="range-cuts">Cuts per second</label>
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
									<button type="button" class="bpm-chip" data-bpm-cuts="3">
										90 BPM (3/s)
									</button>
									<button type="button" class="bpm-chip" data-bpm-cuts="4">
										120 BPM (4/s)
									</button>
									<button type="button" class="bpm-chip" data-bpm-cuts="8">
										Fast Hook (8/s)
									</button>
									<button type="button" class="bpm-chip" data-bpm-cuts="12">
										Viral Pace (12/s)
									</button>
								</div>
							</div>

							<div class="control-grid-2">
								<div class="range-row">
									<div class="range-head">
										<label for="range-duration">Clip duration</label>
										<span id="val-duration" class="range-val">
											3.0s
										</span>
									</div>
									<input
										id="range-duration"
										type="range"
										min="1.5"
										max="6.0"
										step="0.5"
										value="3.0"
									/>
								</div>

								<div class="range-row">
									<div class="range-head">
										<label for="range-zoom">Zoom level</label>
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

							<div class="field-group">
								<div class="field-label-row">
									<label for="custom-bg">Custom background text (optional)</label>
								</div>
								<textarea
									id="custom-bg"
									class="custom-bg-textarea"
									placeholder="Paste a few sentences in any language and every surrounding newspaper frame will use your text."
								/>
							</div>
						</div>
					</details>

					<div class="action-bar">
						<button type="button" id="btn-download" class="btn-primary">
							Download Free Video (No Watermark)
						</button>
						<button type="button" id="btn-regenerate" class="btn-secondary">
							Shuffle Cuts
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
				</div>

				<div class="preview-stage">
					<div class="canvas-frame">
						<canvas
							id="preview-canvas"
							width="450"
							height="800"
							aria-label="Live text match cut animation preview"
						/>
					</div>
					<div class="preview-toolbar">
						<span id="preview-meta" class="preview-meta">
							{preset.defaultAspect} · 1080p · 30 fps · {preset.defaultCuts} cuts/s
						</span>
						<div class="segmented" style="flex:0 0 auto">
							<button type="button" id="btn-play-pause" class="seg-btn">
								Pause
							</button>
							<button type="button" id="btn-preview-sound" class="seg-btn">
								Preview SFX: Off
							</button>
						</div>
					</div>
				</div>
			</div>

			<section id="recent-strip" class="recent-strip" aria-label="Recent exports">
				<div class="recent-header">
					<span>Recent Creations (Stored Locally in Your Browser)</span>
				</div>
				<div id="recent-grid" class="recent-grid" />
			</section>
		</>
	);
}
