import { detectLanguage, isCjkLang, type LangCode } from "./corpus.ts";
import {
	buildCutSequence,
	exportVideo,
	getPreviewDimensions,
	renderFrame,
	type AspectRatio,
	type BackgroundMode,
	type CutLayout,
	type ExportFormat,
	type MarkerStyle,
	type MatchCutConfig,
	type PaperTheme,
	type Resolution,
} from "./engine.ts";
import {
	playSfxPreview,
	playSingleCutSfx,
	unlockAudio,
	type SoundType,
} from "./sfx.ts";

interface RecentItem {
	id: string;
	phrase: string;
	highlightWord: string;
	aspect: AspectRatio;
	cutsPerSecond: number;
	paperTheme: PaperTheme;
	highlightColor: string;
	markerStyle: MarkerStyle;
	thumb: string;
	createdAt: number;
}

interface WordToken {
	text: string;
	start: number;
	end: number;
}

const RECENT_KEY = "tml_recent_cuts_v2";

function loadRecents(): RecentItem[] {
	try {
		const raw = localStorage.getItem(RECENT_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed
			.filter(
				(x): x is RecentItem =>
					x &&
					typeof x === "object" &&
					typeof x.phrase === "string" &&
					typeof x.thumb === "string" &&
					x.thumb.startsWith("data:image/"),
			)
			.slice(0, 6);
	} catch {
		return [];
	}
}

function saveRecent(item: RecentItem): void {
	try {
		const list = loadRecents().filter(
			(x) =>
				!(
					x.phrase === item.phrase &&
					x.highlightWord === item.highlightWord &&
					x.aspect === item.aspect
				),
		);
		list.unshift(item);
		localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
	} catch {
		// ignore quota errors
	}
}

/**
 * Smart tokenizer supporting CJK via Intl.Segmenter + clean Latin word extraction
 * that strips surrounding punctuation so quotes aren't trapped inside the marker.
 */
function tokenizePhrase(phrase: string, lang: LangCode): WordToken[] {
	const trimmed = phrase.trim();
	if (!trimmed) return [];
	const resolved = lang === "auto" ? detectLanguage(trimmed) : lang;

	if (
		isCjkLang(resolved) &&
		typeof Intl !== "undefined" &&
		"Segmenter" in Intl
	) {
		const seg = new Intl.Segmenter(resolved, { granularity: "word" });
		const tokens: WordToken[] = [];
		for (const part of seg.segment(trimmed)) {
			if (part.isWordLike && part.segment.trim()) {
				tokens.push({
					text: part.segment,
					start: part.index,
					end: part.index + part.segment.length,
				});
			}
		}
		if (tokens.length > 0) return tokens;
	}

	const tokens: WordToken[] = [];
	const re = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
	let m: RegExpExecArray | null = re.exec(trimmed);
	while (m !== null) {
		tokens.push({
			text: m[0],
			start: m.index,
			end: m.index + m[0].length,
		});
		m = re.exec(trimmed);
	}
	return tokens;
}

const STYLE_PRESETS: Record<
	string,
	Partial<MatchCutConfig>
> = {
	vox: {
		paperTheme: "newsprint",
		highlightColor: "#FFE548",
		markerStyle: "highlighter",
		backgroundMode: "paper",
		chromaticSplit: false,
		blur: 0.8,
	},
	crime: {
		paperTheme: "vintage",
		highlightColor: "#FF6B5B",
		markerStyle: "circle",
		backgroundMode: "paper",
		chromaticSplit: true,
		blur: 0.9,
	},
	redacted: {
		paperTheme: "book",
		highlightColor: "#141311",
		markerStyle: "redacted",
		backgroundMode: "paper",
		chromaticSplit: false,
		blur: 0.7,
	},
	thriller: {
		paperTheme: "dark",
		highlightColor: "#141311",
		markerStyle: "highlighter",
		backgroundMode: "paper",
		chromaticSplit: true,
		blur: 0.8,
	},
	overlay: {
		paperTheme: "book",
		highlightColor: "#FFE548",
		markerStyle: "highlighter",
		backgroundMode: "white",
		chromaticSplit: false,
		blur: 0,
	},
	greenscreen: {
		paperTheme: "book",
		highlightColor: "#FFE548",
		markerStyle: "highlighter",
		backgroundMode: "greenscreen",
		chromaticSplit: false,
		blur: 0,
	},
};

function initStudio(): void {
	const canvasEl = document.getElementById(
		"preview-canvas",
	) as HTMLCanvasElement | null;
	const phraseInputEl = document.getElementById(
		"phrase-input",
	) as HTMLInputElement | null;
	if (!canvasEl || !phraseInputEl) return;

	const ctx2d = canvasEl.getContext("2d");
	if (!ctx2d) return;

	const canvas: HTMLCanvasElement = canvasEl;
	const phraseInput: HTMLInputElement = phraseInputEl;
	const ctx: CanvasRenderingContext2D = ctx2d;

	const root = document.getElementById("studio-root");
	const defaultPhrase = root?.dataset.defaultPhrase || "Highlight a word";
	const defaultHighlight = root?.dataset.defaultHighlight || "word";
	const defaultAspect = (root?.dataset.defaultAspect as AspectRatio) || "9:16";
	const defaultCuts = Number(root?.dataset.defaultCuts || "12");
	const defaultDuration = Number(root?.dataset.defaultDuration || "3.0");
	const defaultTheme = (root?.dataset.defaultTheme as PaperTheme) || "mixed";
	const defaultSound = (root?.dataset.defaultSound as SoundType) || "paper";
	const defaultColor = root?.dataset.defaultColor || "#FFE548";

	const cfg: MatchCutConfig = {
		phrase: phraseInput.value.trim() || defaultPhrase,
		highlightWord: defaultHighlight,
		anchorStart: -1,
		anchorEnd: -1,
		sequenceMode: false,
		sequenceLines: "They said *AI*\nwould *change*\n*everything*",
		aspect: defaultAspect,
		resolution: "1080p",
		fps: 30,
		format: "mp4",
		language: "auto",
		sound: defaultSound,
		cutsPerSecond: defaultCuts,
		duration: defaultDuration,
		zoom: 1.35,
		blur: 0.8,
		highlightColor: defaultColor,
		markerStyle: "highlighter",
		paperTheme: defaultTheme,
		backgroundMode: "paper",
		chromaticSplit: false,
		showSafeZone: false,
		customBackground: "",
		seed: Math.floor(Math.random() * 1_000_000) + 17,
	};

	// Hydrate Shareable Preset URL params if present
	const params = new URLSearchParams(window.location.search);
	if (params.get("p")) {
		cfg.phrase = params.get("p")!.slice(0, 40);
		phraseInput.value = cfg.phrase;
	}
	if (params.get("h")) cfg.highlightWord = params.get("h")!.slice(0, 40);
	if (params.get("ar") && ["9:16", "4:5", "1:1", "16:9"].includes(params.get("ar")!)) {
		cfg.aspect = params.get("ar") as AspectRatio;
	}
	if (params.get("cps")) {
		const n = Number(params.get("cps"));
		if (n >= 2 && n <= 24) cfg.cutsPerSecond = n;
	}
	if (params.get("dur")) {
		const d = Number(params.get("dur"));
		if (d >= 1.5 && d <= 6) cfg.duration = d;
	}
	if (params.get("theme") && ["mixed", "newsprint", "vintage", "book", "dark"].includes(params.get("theme")!)) {
		cfg.paperTheme = params.get("theme") as PaperTheme;
	}
	if (params.get("mk") && ["highlighter", "circle", "redacted", "underline"].includes(params.get("mk")!)) {
		cfg.markerStyle = params.get("mk") as MarkerStyle;
	}
	if (params.get("col") && /^#[0-9a-f]{6}$/i.test(params.get("col")!)) {
		cfg.highlightColor = params.get("col")!;
	}
	if (params.get("bg") && ["paper", "greenscreen", "white"].includes(params.get("bg")!)) {
		cfg.backgroundMode = params.get("bg") as BackgroundMode;
	}
	if (params.get("rgb") === "1") cfg.chromaticSplit = true;

	let layouts: CutLayout[] = buildCutSequence(cfg);
	let playing = true;
	let isVisible = true;
	let soundEnabledInPreview = false;
	let pausedElapsed = 0;
	let startTs: number | null = null;
	let lastCutIndex = -1;
	let rafId: number | null = null;
	let isExporting = false;
	let exportAbort: AbortController | null = null;

	// DOM handles
	const wordPillsEl = document.getElementById("word-pills");
	const charCountEl = document.getElementById("char-count");
	const previewMetaEl = document.getElementById("preview-meta");
	const playPauseBtn = document.getElementById("btn-play-pause");
	const soundToggleBtn = document.getElementById("btn-preview-sound");
	const safeZoneBtn = document.getElementById("btn-safe-zone");
	const regenerateBtn = document.getElementById("btn-regenerate");
	const copyPresetBtn = document.getElementById("btn-copy-preset");
	const downloadBtn = document.getElementById(
		"btn-download",
	) as HTMLButtonElement | null;
	const cancelBtn = document.getElementById(
		"btn-cancel-export",
	) as HTMLButtonElement | null;
	const progressWrap = document.getElementById("progress-wrap");
	const progressFill = document.getElementById("progress-fill");
	const progressText = document.getElementById("progress-text");
	const postExportBar = document.getElementById("post-export-bar");

	const singleWrap = document.getElementById("single-input-wrap");
	const seqWrap = document.getElementById("sequence-input-wrap");
	const seqTextarea = document.getElementById(
		"sequence-lines",
	) as HTMLTextAreaElement | null;

	const langSelect = document.getElementById(
		"select-lang",
	) as HTMLSelectElement | null;
	const soundSelect = document.getElementById(
		"select-sound",
	) as HTMLSelectElement | null;
	const sfxPreviewBtn = document.getElementById("btn-sfx-preview");
	const formatSelect = document.getElementById(
		"select-format",
	) as HTMLSelectElement | null;
	const paperSelect = document.getElementById(
		"select-paper",
	) as HTMLSelectElement | null;
	const markerSelect = document.getElementById(
		"select-marker",
	) as HTMLSelectElement | null;
	const bgModeSelect = document.getElementById(
		"select-bgmode",
	) as HTMLSelectElement | null;
	const rgbToggle = document.getElementById(
		"toggle-rgb",
	) as HTMLInputElement | null;
	const customBgEl = document.getElementById(
		"custom-bg",
	) as HTMLTextAreaElement | null;

	const cutsSlider = document.getElementById(
		"range-cuts",
	) as HTMLInputElement | null;
	const cutsVal = document.getElementById("val-cuts");
	const tapTempoBtn = document.getElementById("btn-tap-tempo");
	const durSlider = document.getElementById(
		"range-duration",
	) as HTMLInputElement | null;
	const durVal = document.getElementById("val-duration");
	const zoomSlider = document.getElementById(
		"range-zoom",
	) as HTMLInputElement | null;
	const zoomVal = document.getElementById("val-zoom");
	const blurSlider = document.getElementById(
		"range-blur",
	) as HTMLInputElement | null;
	const blurVal = document.getElementById("val-blur");

	function stopLoop(): void {
		if (rafId !== null) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}
	}

	function shouldRunLoop(): boolean {
		return playing && isVisible && !document.hidden && !isExporting;
	}

	function startLoop(): void {
		if (rafId !== null || !shouldRunLoop()) return;
		startTs = null;
		rafId = requestAnimationFrame(tick);
	}

	function renderStaticCurrentFrame(): void {
		renderFrame(ctx, canvas.width, canvas.height, cfg, layouts, pausedElapsed, false);
	}

	function syncCanvasSize(): void {
		const { width, height } = getPreviewDimensions(cfg.aspect);
		canvas.width = width;
		canvas.height = height;
		canvas.style.aspectRatio = `${width} / ${height}`;
		if (previewMetaEl) {
			previewMetaEl.textContent = `${cfg.aspect} · ${cfg.resolution} · ${cfg.fps} fps · ${cfg.cutsPerSecond} cuts/s`;
		}
		if (safeZoneBtn) {
			safeZoneBtn.style.display = cfg.aspect === "9:16" ? "" : "none";
		}
	}

	function rebuild(): void {
		layouts = buildCutSequence(cfg);
		pausedElapsed = 0;
		startTs = null;
		lastCutIndex = -1;
		syncCanvasSize();
		renderStaticCurrentFrame();
		if (shouldRunLoop()) startLoop();
	}

	function renderWordPills(): void {
		if (!wordPillsEl) return;
		const text = cfg.phrase.trim();
		const tokens = tokenizePhrase(text, cfg.language);

		wordPillsEl.innerHTML = "";
		if (!text) {
			if (downloadBtn) downloadBtn.disabled = true;
			return;
		}
		if (downloadBtn && !isExporting) downloadBtn.disabled = false;

		// Ensure anchorStart/anchorEnd stays valid
		const isAllSelected =
			cfg.anchorStart === 0 && cfg.anchorEnd === text.length;
		if (!isAllSelected) {
			const matchedToken =
				tokens.find(
					(t) =>
						t.start === cfg.anchorStart && t.end === cfg.anchorEnd,
				) ||
				tokens.find(
					(t) => t.text.toLowerCase() === cfg.highlightWord.toLowerCase(),
				) ||
				tokens[tokens.length - 1];
			if (matchedToken) {
				cfg.highlightWord = matchedToken.text;
				cfg.anchorStart = matchedToken.start;
				cfg.anchorEnd = matchedToken.end;
			} else {
				cfg.highlightWord = text;
				cfg.anchorStart = 0;
				cfg.anchorEnd = text.length;
			}
		}

		if (tokens.length > 1) {
			const allBtn = document.createElement("button");
			allBtn.type = "button";
			allBtn.className = `word-pill${cfg.anchorStart === 0 && cfg.anchorEnd === text.length ? " active" : ""}`;
			allBtn.textContent = "All words";
			allBtn.addEventListener("click", () => {
				cfg.highlightWord = text;
				cfg.anchorStart = 0;
				cfg.anchorEnd = text.length;
				renderWordPills();
				rebuild();
			});
			wordPillsEl.appendChild(allBtn);
		}

		for (const tok of tokens) {
			const btn = document.createElement("button");
			btn.type = "button";
			const active =
				cfg.anchorStart === tok.start && cfg.anchorEnd === tok.end;
			btn.className = `word-pill${active ? " active" : ""}`;
			btn.textContent = tok.text;
			btn.addEventListener("click", () => {
				cfg.highlightWord = tok.text;
				cfg.anchorStart = tok.start;
				cfg.anchorEnd = tok.end;
				renderWordPills();
				rebuild();
			});
			wordPillsEl.appendChild(btn);
		}
	}

	function renderRecents(): void {
		const strip = document.getElementById("recent-strip");
		const grid = document.getElementById("recent-grid");
		if (!strip || !grid) return;
		const items = loadRecents();
		if (items.length === 0) {
			strip.classList.remove("has-items");
			return;
		}
		strip.classList.add("has-items");
		grid.innerHTML = "";
		for (const item of items) {
			const card = document.createElement("button");
			card.type = "button";
			card.className = "recent-card";

			const img = document.createElement("img");
			img.className = "recent-thumb";
			img.src = item.thumb;
			img.width = 44;
			img.height = 44;
			img.alt = `Saved cut preview for ${item.phrase}`;

			const info = document.createElement("div");
			info.className = "recent-info";
			const ph = document.createElement("div");
			ph.className = "recent-phrase";
			ph.textContent = item.phrase;
			const sub = document.createElement("div");
			sub.className = "recent-sub";
			sub.textContent = `${item.aspect} · ${item.cutsPerSecond} cuts/s`;

			info.appendChild(ph);
			info.appendChild(sub);
			card.appendChild(img);
			card.appendChild(info);

			card.addEventListener("click", () => {
				cfg.sequenceMode = false;
				cfg.phrase = item.phrase;
				cfg.highlightWord = item.highlightWord;
				cfg.anchorStart = -1;
				cfg.anchorEnd = -1;
				cfg.aspect = item.aspect;
				cfg.cutsPerSecond = item.cutsPerSecond;
				cfg.paperTheme = item.paperTheme;
				cfg.highlightColor = item.highlightColor;
				cfg.markerStyle = item.markerStyle || "highlighter";
				phraseInput.value = item.phrase;
				syncControlsToConfig();
				renderWordPills();
				rebuild();
				window.scrollTo({ top: 0, behavior: "smooth" });
			});
			grid.appendChild(card);
		}
	}

	function syncControlsToConfig(): void {
		document
			.querySelectorAll<HTMLButtonElement>("[data-mode]")
			.forEach((b) =>
				b.classList.toggle(
					"active",
					(b.dataset.mode === "sequence") === cfg.sequenceMode,
				),
			);
		if (singleWrap) singleWrap.style.display = cfg.sequenceMode ? "none" : "";
		if (seqWrap) seqWrap.style.display = cfg.sequenceMode ? "" : "none";
		if (seqTextarea && !seqTextarea.value) seqTextarea.value = cfg.sequenceLines;

		document
			.querySelectorAll<HTMLButtonElement>("[data-aspect]")
			.forEach((b) =>
				b.classList.toggle("active", b.dataset.aspect === cfg.aspect),
			);
		document
			.querySelectorAll<HTMLButtonElement>("[data-res]")
			.forEach((b) =>
				b.classList.toggle("active", b.dataset.res === cfg.resolution),
			);
		document
			.querySelectorAll<HTMLButtonElement>("[data-fps]")
			.forEach((b) =>
				b.classList.toggle("active", Number(b.dataset.fps) === cfg.fps),
			);
		document
			.querySelectorAll<HTMLButtonElement>("[data-color]")
			.forEach((b) =>
				b.classList.toggle(
					"active",
					b.dataset.color?.toLowerCase() ===
						cfg.highlightColor.toLowerCase(),
				),
			);
		if (cutsSlider) cutsSlider.value = String(cfg.cutsPerSecond);
		if (cutsVal) cutsVal.textContent = `${cfg.cutsPerSecond} cuts/s`;
		if (durSlider) durSlider.value = String(cfg.duration);
		if (durVal) durVal.textContent = `${cfg.duration.toFixed(1)}s`;
		if (zoomSlider) zoomSlider.value = String(cfg.zoom);
		if (zoomVal) zoomVal.textContent = `${cfg.zoom.toFixed(2)}×`;
		if (blurSlider) blurSlider.value = String(cfg.blur);
		if (blurVal) blurVal.textContent = `${cfg.blur.toFixed(1)}×`;
		if (paperSelect) paperSelect.value = cfg.paperTheme;
		if (soundSelect) soundSelect.value = cfg.sound;
		if (markerSelect) markerSelect.value = cfg.markerStyle;
		if (bgModeSelect) bgModeSelect.value = cfg.backgroundMode;
		if (rgbToggle) rgbToggle.checked = cfg.chromaticSplit;
		if (safeZoneBtn) {
			safeZoneBtn.classList.toggle("active", cfg.showSafeZone);
		}
		if (charCountEl) charCountEl.textContent = `${cfg.phrase.length}/40`;
	}

	function buildShareUrl(): string {
		const u = new URL(window.location.href);
		u.search = "";
		u.searchParams.set("p", cfg.phrase);
		u.searchParams.set("h", cfg.highlightWord);
		u.searchParams.set("ar", cfg.aspect);
		u.searchParams.set("cps", String(cfg.cutsPerSecond));
		u.searchParams.set("dur", String(cfg.duration));
		u.searchParams.set("theme", cfg.paperTheme);
		u.searchParams.set("mk", cfg.markerStyle);
		u.searchParams.set("col", cfg.highlightColor);
		if (cfg.backgroundMode !== "paper") u.searchParams.set("bg", cfg.backgroundMode);
		if (cfg.chromaticSplit) u.searchParams.set("rgb", "1");
		return u.toString();
	}

	// Mode toggle (Single Phrase vs Multi-Beat Sequence)
	document
		.querySelectorAll<HTMLButtonElement>("[data-mode]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.sequenceMode = btn.dataset.mode === "sequence";
				if (cfg.sequenceMode && cfg.duration < 3.5) {
					cfg.duration = 4.5;
				}
				syncControlsToConfig();
				rebuild();
			});
		});

	seqTextarea?.addEventListener("input", () => {
		cfg.sequenceLines = seqTextarea.value;
		rebuild();
	});

	// Style Preset Chips
	document
		.querySelectorAll<HTMLButtonElement>("[data-style-preset]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				const key = btn.dataset.stylePreset || "";
				const preset = STYLE_PRESETS[key];
				if (!preset) return;
				Object.assign(cfg, preset);
				document
					.querySelectorAll<HTMLButtonElement>("[data-style-preset]")
					.forEach((b) => b.classList.toggle("active", b === btn));
				syncControlsToConfig();
				rebuild();
			});
		});

	phraseInput.addEventListener("input", () => {
		cfg.phrase = phraseInput.value.slice(0, 40);
		cfg.anchorStart = -1;
		cfg.anchorEnd = -1;
		if (charCountEl) charCountEl.textContent = `${cfg.phrase.length}/40`;
		renderWordPills();
		rebuild();
	});

	// Keyboard shortcuts: `/` focus input, Space toggle play/pause when not typing
	document.addEventListener("keydown", (e) => {
		const activeTag = document.activeElement?.tagName;
		const typing = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";
		if (e.key === "/" && !typing) {
			e.preventDefault();
			phraseInput.focus();
			phraseInput.select();
		} else if (e.key === " " && !typing && document.activeElement?.tagName !== "BUTTON") {
			e.preventDefault();
			playPauseBtn?.click();
		}
	});

	document
		.querySelectorAll<HTMLButtonElement>("[data-aspect]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.aspect = (btn.dataset.aspect as AspectRatio) || "9:16";
				syncControlsToConfig();
				rebuild();
			});
		});

	document
		.querySelectorAll<HTMLButtonElement>("[data-res]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.resolution = (btn.dataset.res as Resolution) || "1080p";
				syncControlsToConfig();
				syncCanvasSize();
			});
		});

	document
		.querySelectorAll<HTMLButtonElement>("[data-fps]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.fps = (Number(btn.dataset.fps) as 24 | 30 | 60) || 30;
				syncControlsToConfig();
				syncCanvasSize();
			});
		});

	document
		.querySelectorAll<HTMLButtonElement>("[data-color]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.highlightColor = btn.dataset.color || "#FFE548";
				syncControlsToConfig();
				renderStaticCurrentFrame();
			});
		});

	langSelect?.addEventListener("change", () => {
		cfg.language = (langSelect.value as LangCode) || "auto";
		renderWordPills();
		rebuild();
	});

	soundSelect?.addEventListener("change", () => {
		cfg.sound = (soundSelect.value as SoundType) || "paper";
	});

	sfxPreviewBtn?.addEventListener("click", () => {
		void playSfxPreview(cfg.sound);
	});

	formatSelect?.addEventListener("change", () => {
		cfg.format = (formatSelect.value as ExportFormat) || "mp4";
	});

	paperSelect?.addEventListener("change", () => {
		cfg.paperTheme = (paperSelect.value as PaperTheme) || "mixed";
		rebuild();
	});

	markerSelect?.addEventListener("change", () => {
		cfg.markerStyle = (markerSelect.value as MarkerStyle) || "highlighter";
		renderStaticCurrentFrame();
	});

	bgModeSelect?.addEventListener("change", () => {
		cfg.backgroundMode = (bgModeSelect.value as BackgroundMode) || "paper";
		renderStaticCurrentFrame();
	});

	rgbToggle?.addEventListener("change", () => {
		cfg.chromaticSplit = rgbToggle.checked;
		renderStaticCurrentFrame();
	});

	customBgEl?.addEventListener("input", () => {
		cfg.customBackground = customBgEl.value;
		rebuild();
	});

	cutsSlider?.addEventListener("input", () => {
		cfg.cutsPerSecond = Number(cutsSlider.value) || 12;
		syncControlsToConfig();
		rebuild();
	});

	// Tap Tempo BPM sync
	let tapTimes: number[] = [];
	tapTempoBtn?.addEventListener("click", () => {
		const now = performance.now();
		if (tapTimes.length > 0 && now - tapTimes[tapTimes.length - 1] > 2000) {
			tapTimes = [];
		}
		tapTimes.push(now);
		if (tapTimes.length > 5) tapTimes.shift();
		if (tapTimes.length >= 2) {
			const avgMs =
				(tapTimes[tapTimes.length - 1] - tapTimes[0]) / (tapTimes.length - 1);
			const bpm = Math.round(60000 / Math.max(200, avgMs));
			const cuts = Math.max(2, Math.min(24, Math.round(bpm / 30)));
			cfg.cutsPerSecond = cuts;
			syncControlsToConfig();
			rebuild();
			tapTempoBtn.textContent = `${bpm} BPM → ${cuts}/s`;
		} else {
			tapTempoBtn.textContent = "Tap again...";
		}
	});

	document
		.querySelectorAll<HTMLButtonElement>("[data-bpm-cuts]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.cutsPerSecond = Number(btn.dataset.bpmCuts) || 8;
				syncControlsToConfig();
				rebuild();
			});
		});

	durSlider?.addEventListener("input", () => {
		cfg.duration = Number(durSlider.value) || 3;
		syncControlsToConfig();
		rebuild();
	});

	zoomSlider?.addEventListener("input", () => {
		cfg.zoom = Number(zoomSlider.value) || 1.35;
		syncControlsToConfig();
		if (!playing) renderStaticCurrentFrame();
	});

	blurSlider?.addEventListener("input", () => {
		cfg.blur = Number(blurSlider.value) || 0;
		syncControlsToConfig();
		if (!playing) renderStaticCurrentFrame();
	});

	playPauseBtn?.addEventListener("click", () => {
		playing = !playing;
		playPauseBtn.textContent = playing ? "Pause" : "Play";
		if (playing) {
			startLoop();
		} else {
			stopLoop();
		}
	});

	soundToggleBtn?.addEventListener("click", async () => {
		soundEnabledInPreview = !soundEnabledInPreview;
		soundToggleBtn.textContent = soundEnabledInPreview
			? "SFX: On"
			: "SFX: Off";
		soundToggleBtn.classList.toggle("active", soundEnabledInPreview);
		if (soundEnabledInPreview) {
			await unlockAudio();
			playSingleCutSfx(cfg.sound, 1);
		}
	});

	safeZoneBtn?.addEventListener("click", () => {
		cfg.showSafeZone = !cfg.showSafeZone;
		syncControlsToConfig();
		if (!playing) renderStaticCurrentFrame();
	});

	regenerateBtn?.addEventListener("click", () => {
		cfg.seed = Math.floor(Math.random() * 1_000_000) + 1;
		rebuild();
	});

	const handleCopyPreset = async (targetBtn: HTMLElement | null) => {
		const url = buildShareUrl();
		try {
			await navigator.clipboard.writeText(url);
			if (targetBtn) {
				const prev = targetBtn.textContent;
				targetBtn.textContent = "Preset Link Copied ✓";
				setTimeout(() => {
					if (prev) targetBtn.textContent = prev;
				}, 1800);
			}
		} catch {
			window.prompt("Copy your preset link:", url);
		}
	};

	copyPresetBtn?.addEventListener("click", () => void handleCopyPreset(copyPresetBtn));

	// Post-export action buttons
	document.getElementById("post-copy-link")?.addEventListener("click", (e) => {
		void handleCopyPreset(e.currentTarget as HTMLElement);
	});
	document.getElementById("post-switch-169")?.addEventListener("click", () => {
		cfg.aspect = cfg.aspect === "16:9" ? "9:16" : "16:9";
		syncControlsToConfig();
		rebuild();
	});
	document.getElementById("post-greenscreen")?.addEventListener("click", () => {
		cfg.backgroundMode =
			cfg.backgroundMode === "greenscreen" ? "paper" : "greenscreen";
		syncControlsToConfig();
		renderStaticCurrentFrame();
	});
	document.getElementById("post-cover-png")?.addEventListener("click", () => {
		const dims = getPreviewDimensions(cfg.aspect);
		const hdCanvas = document.createElement("canvas");
		hdCanvas.width = dims.width * 2;
		hdCanvas.height = dims.height * 2;
		const hctx = hdCanvas.getContext("2d");
		if (!hctx) return;
		renderFrame(hctx, hdCanvas.width, hdCanvas.height, cfg, layouts, pausedElapsed, true);
		const slug =
			(cfg.highlightWord || cfg.phrase || "text-match-cut")
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, "-")
				.replace(/^-|-$/g, "") || "text-match-cut";
		const a = document.createElement("a");
		a.href = hdCanvas.toDataURL("image/png");
		a.download = `${slug}-cover-textmatchlab.png`;
		document.body.appendChild(a);
		a.click();
		a.remove();
	});

	// Example prompt cards & platform preset buttons
	document
		.querySelectorAll<HTMLButtonElement>("[data-example-phrase]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.sequenceMode = false;
				cfg.phrase = btn.dataset.examplePhrase || "Highlight a word";
				cfg.highlightWord = btn.dataset.exampleHighlight || "";
				cfg.anchorStart = -1;
				cfg.anchorEnd = -1;
				if (btn.dataset.exampleColor) {
					cfg.highlightColor = btn.dataset.exampleColor;
				}
				if (btn.dataset.exampleTheme) {
					cfg.paperTheme = btn.dataset.exampleTheme as PaperTheme;
				}
				if (btn.dataset.exampleMarker) {
					cfg.markerStyle = btn.dataset.exampleMarker as MarkerStyle;
				}
				phraseInput.value = cfg.phrase;
				syncControlsToConfig();
				renderWordPills();
				rebuild();
				window.scrollTo({ top: 0, behavior: "smooth" });
			});
		});

	document
		.querySelectorAll<HTMLButtonElement>("[data-preset-aspect]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.aspect = (btn.dataset.presetAspect as AspectRatio) || "9:16";
				if (btn.dataset.presetCuts) {
					cfg.cutsPerSecond = Number(btn.dataset.presetCuts);
				}
				syncControlsToConfig();
				rebuild();
				window.scrollTo({ top: 0, behavior: "smooth" });
			});
		});

	cancelBtn?.addEventListener("click", () => {
		exportAbort?.abort();
	});

	downloadBtn?.addEventListener("click", async () => {
		if (isExporting) return;
		if (!cfg.sequenceMode && !cfg.phrase.trim()) return;

		isExporting = true;
		stopLoop();
		exportAbort = new AbortController();
		downloadBtn.disabled = true;
		const origLabel = downloadBtn.textContent || "Download Free MP4";
		downloadBtn.textContent = "Rendering...";
		if (cancelBtn) cancelBtn.style.display = "";
		progressWrap?.classList.add("visible");
		postExportBar?.classList.remove("visible");

		try {
			const { blob, ext } = await exportVideo(
				cfg,
				layouts,
				(pct, msg) => {
					if (progressFill) progressFill.style.width = `${pct}%`;
					if (progressText) progressText.textContent = msg;
				},
				exportAbort.signal,
			);

			const slug =
				(cfg.highlightWord || cfg.phrase || "text-match-cut")
					.toLowerCase()
					.replace(/[^a-z0-9]+/g, "-")
					.replace(/^-|-$/g, "") || "text-match-cut";

			const filename = `${slug}-matchcut-${cfg.resolution}-textmatchlab.${ext}`;
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = filename;
			document.body.appendChild(a);
			a.click();
			a.remove();
			setTimeout(() => URL.revokeObjectURL(url), 5000);

			// Generate compact 88x88 thumbnail (saves >90% localStorage space)
			renderFrame(ctx, canvas.width, canvas.height, cfg, layouts, 0, true);
			const thumbCanvas = document.createElement("canvas");
			thumbCanvas.width = 88;
			thumbCanvas.height = 88;
			const tctx = thumbCanvas.getContext("2d");
			let thumbData = "";
			if (tctx) {
				const side = Math.min(canvas.width, canvas.height);
				tctx.drawImage(
					canvas,
					(canvas.width - side) / 2,
					(canvas.height - side) / 2,
					side,
					side,
					0,
					0,
					88,
					88,
				);
				thumbData = thumbCanvas.toDataURL("image/jpeg", 0.65);
			}

			if (thumbData) {
				saveRecent({
					id: String(Date.now()),
					phrase: cfg.sequenceMode ? "Multi-Beat Sequence" : cfg.phrase,
					highlightWord: cfg.highlightWord,
					aspect: cfg.aspect,
					cutsPerSecond: cfg.cutsPerSecond,
					paperTheme: cfg.paperTheme,
					highlightColor: cfg.highlightColor,
					markerStyle: cfg.markerStyle,
					thumb: thumbData,
					createdAt: Date.now(),
				});
				renderRecents();
			}

			if (progressFill) progressFill.style.width = "100%";
			if (progressText) {
				progressText.textContent = `Downloaded ${filename} (${(blob.size / 1024).toFixed(0)} KB)`;
			}
			postExportBar?.classList.add("visible");
		} catch (err) {
			if ((err as Error)?.name === "AbortError") {
				if (progressText) progressText.textContent = "Export cancelled.";
			} else {
				const msg = err instanceof Error ? err.message : String(err);
				if (progressText) progressText.textContent = `Export failed: ${msg}`;
			}
		} finally {
			isExporting = false;
			exportAbort = null;
			downloadBtn.disabled = false;
			downloadBtn.textContent = origLabel;
			if (cancelBtn) cancelBtn.style.display = "none";
			if (shouldRunLoop()) startLoop();
		}
	});

	// Safe, power-efficient animation loop (stops completely when paused/hidden/off-screen!)
	function tick(now: number): void {
		rafId = null;
		if (!shouldRunLoop()) return;
		try {
			if (startTs === null) {
				startTs = now - pausedElapsed * 1000;
			}
			const elapsed = Math.max(0, (now - startTs) / 1000) % cfg.duration;
			pausedElapsed = elapsed;
			renderFrame(ctx, canvas.width, canvas.height, cfg, layouts, elapsed, false);
			const cutIdx = Math.floor(elapsed * cfg.cutsPerSecond);
			if (soundEnabledInPreview && cutIdx !== lastCutIndex) {
				playSingleCutSfx(cfg.sound, cutIdx);
			}
			lastCutIndex = cutIdx;
		} finally {
			if (shouldRunLoop()) {
				rafId = requestAnimationFrame(tick);
			}
		}
	}

	// Pause rAF when tab hidden or canvas scrolled out of viewport
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) {
			stopLoop();
		} else if (shouldRunLoop()) {
			startLoop();
		}
	});

	if (typeof IntersectionObserver !== "undefined") {
		const io = new IntersectionObserver(
			(entries) => {
				isVisible = entries[0]?.isIntersecting ?? true;
				if (isVisible && shouldRunLoop()) {
					startLoop();
				} else {
					stopLoop();
				}
			},
			{ threshold: 0.05 },
		);
		io.observe(canvas);
	}

	syncControlsToConfig();
	renderWordPills();
	rebuild();
	renderRecents();
	startLoop();
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", initStudio);
} else {
	initStudio();
}
