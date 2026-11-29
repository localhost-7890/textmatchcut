import type { LangCode } from "./corpus.ts";
import {
	buildCutSequence,
	exportVideo,
	getDimensions,
	getPreviewDimensions,
	getValidSequenceLines,
	parseSequenceBeats,
	renderFrame,
	tokenizeText,
	type AspectRatio,
	type BackgroundMode,
	type CutLayout,
	type MarkerStyle,
	type MatchCutConfig,
	type PaperTheme,
	type Resolution,
} from "./engine.ts";
import { playSingleCutSfx, SOUND_LABELS, unlockAudio, type SoundType } from "./sfx.ts";

interface RecentItem {
	id: string;
	displayTitle: string;
	sequenceMode: boolean;
	sequenceLines: string;
	phrase: string;
	highlightWord: string;
	anchorStart: number;
	anchorEnd: number;
	aspect: AspectRatio;
	resolution: Resolution;
	fps: 30 | 60;
	cutsPerSecond: number;
	duration: number;
	zoom: number;
	blur: number;
	paperTheme: PaperTheme;
	highlightColor: string;
	markerStyle: MarkerStyle;
	backgroundMode: BackgroundMode;
	language: LangCode;
	sound: SoundType;
	thumb: string;
	createdAt: number;
}

const RECENT_KEY = "tml_recent_cuts_v3";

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
		const sig = (x: RecentItem) =>
			x.sequenceMode
				? `seq|${x.sequenceLines.trim()}|${x.aspect}|${x.markerStyle}|${x.backgroundMode}`
				: `sgl|${x.phrase}|${x.highlightWord}|${x.anchorStart}:${x.anchorEnd}|${x.aspect}|${x.markerStyle}|${x.backgroundMode}`;
		const targetSig = sig(item);
		const list = loadRecents().filter((x) => sig(x) !== targetSig);
		list.unshift(item);
		localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
	} catch {
		// ignore quota errors
	}
}

function buildSafeSlug(raw: string): string {
	const cleaned = raw
		.trim()
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 32);
	return cleaned || "clip";
}

// 4 pure editorial visual styles (zero overlay modes pretending to be visual styles!)
const STYLE_PRESETS: Record<
	string,
	Pick<
		MatchCutConfig,
		"paperTheme" | "highlightColor" | "markerStyle" | "backgroundMode" | "blur"
	>
> = {
	vox: {
		paperTheme: "newsprint",
		highlightColor: "#FFE548",
		markerStyle: "highlighter",
		backgroundMode: "paper",
		blur: 0.8,
	},
	crime: {
		paperTheme: "vintage",
		highlightColor: "#FF6B5B",
		markerStyle: "circle",
		backgroundMode: "paper",
		blur: 0.9,
	},
	redacted: {
		paperTheme: "book",
		highlightColor: "#141311",
		markerStyle: "redacted",
		backgroundMode: "paper",
		blur: 0.7,
	},
	thriller: {
		paperTheme: "dark",
		highlightColor: "#141311",
		markerStyle: "highlighter",
		backgroundMode: "paper",
		blur: 0.8,
	},
};

const VALID_LANGS: LangCode[] = [
	"auto",
	"en",
	"zh",
	"ja",
	"ko",
	"es",
	"fr",
	"de",
	"pt",
	"it",
	"id",
];
const VALID_SOUNDS = Object.keys(SOUND_LABELS) as SoundType[];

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
	const rawDefaultAspect = root?.dataset.defaultAspect || "9:16";
	const defaultAspect: AspectRatio =
		rawDefaultAspect === "16:9" || rawDefaultAspect === "1:1"
			? rawDefaultAspect
			: "9:16";
	const defaultCuts = Math.max(
		4,
		Math.min(20, Math.round(Number(root?.dataset.defaultCuts || "12"))),
	);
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
		showSafeZone: false,
		customBackground: "",
		seed: Math.floor(Math.random() * 1_000_000) + 17,
	};

	// Hydrate complete shareable URL params cleanly
	const params = new URLSearchParams(window.location.search);
	if (params.get("mode") === "seq" && params.get("lines")) {
		cfg.sequenceMode = true;
		cfg.sequenceLines = params.get("lines")!.slice(0, 400);
	}
	if (params.get("p")) {
		cfg.phrase = params.get("p")!.slice(0, 40);
		phraseInput.value = cfg.phrase;
	}
	if (params.get("h")) cfg.highlightWord = params.get("h")!.slice(0, 40);
	if (params.get("all") === "1") {
		cfg.anchorStart = 0;
		cfg.anchorEnd = cfg.phrase.trim().length;
		cfg.highlightWord = cfg.phrase.trim();
	} else if (params.get("as") && params.get("ae")) {
		const s = Number(params.get("as"));
		const e = Number(params.get("ae"));
		if (
			Number.isInteger(s) &&
			Number.isInteger(e) &&
			s >= 0 &&
			e > s &&
			e <= cfg.phrase.trim().length
		) {
			cfg.anchorStart = s;
			cfg.anchorEnd = e;
			cfg.highlightWord = cfg.phrase.trim().slice(s, e);
		}
	}
	const arParam = params.get("ar");
	if (arParam === "9:16" || arParam === "1:1" || arParam === "16:9") {
		cfg.aspect = arParam;
	} else if (arParam === "4:5") {
		cfg.aspect = "9:16";
	}
	if (params.get("res") === "4K" || params.get("res") === "1080p") {
		cfg.resolution = params.get("res") as Resolution;
	}
	if (params.get("fps") === "60" || params.get("fps") === "30") {
		cfg.fps = Number(params.get("fps")) as 30 | 60;
	}
	if (params.get("cps")) {
		const n = Math.round(Number(params.get("cps")));
		if (n >= 4 && n <= 20) cfg.cutsPerSecond = n;
	}
	if (params.get("dur")) {
		const d = Math.round(Number(params.get("dur")) * 2) / 2;
		if (d >= 1.5 && d <= 6.0) cfg.duration = d;
	}
	if (params.get("zoom")) {
		const z = Math.round(Number(params.get("zoom")) * 20) / 20;
		if (z >= 1.0 && z <= 2.0) cfg.zoom = z;
	}
	if (params.get("blur")) {
		const b = Math.round(Number(params.get("blur")) * 10) / 10;
		if (b >= 0 && b <= 2.0) cfg.blur = b;
	}
	if (
		params.get("theme") &&
		["mixed", "newsprint", "vintage", "book", "dark"].includes(
			params.get("theme")!,
		)
	) {
		cfg.paperTheme = params.get("theme") as PaperTheme;
	}
	if (
		params.get("mk") &&
		["highlighter", "circle", "redacted", "underline"].includes(
			params.get("mk")!,
		)
	) {
		cfg.markerStyle = params.get("mk") as MarkerStyle;
	}
	if (params.get("col") && /^#[0-9a-f]{6}$/i.test(params.get("col")!)) {
		cfg.highlightColor = params.get("col")!;
	}
	if (
		params.get("bg") &&
		["paper", "greenscreen", "white"].includes(params.get("bg")!)
	) {
		cfg.backgroundMode = params.get("bg") as BackgroundMode;
	}
	if (
		params.get("lang") &&
		VALID_LANGS.includes(params.get("lang") as LangCode)
	) {
		cfg.language = params.get("lang") as LangCode;
	}
	if (
		params.get("sfx") &&
		VALID_SOUNDS.includes(params.get("sfx") as SoundType)
	) {
		cfg.sound = params.get("sfx") as SoundType;
	}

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
	let userHasEditedPhrase = Boolean(params.get("p"));
	let savedSingleDuration = cfg.duration;

	// DOM handles
	const wordPillsEl = document.getElementById("word-pills");
	const charCountEl = document.getElementById("char-count");
	const seqLineCountEl = document.getElementById("seq-line-count");
	const seqLimitHintEl = document.getElementById("seq-limit-hint");
	const previewMetaEl = document.getElementById("preview-meta");
	const playPauseBtn = document.getElementById("btn-play-pause");
	const soundToggleBtn = document.getElementById("btn-preview-sound");
	const safeZoneBtn = document.getElementById("btn-safe-zone");
	const regenerateBtn = document.getElementById("btn-regenerate");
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
	const btnModeSequence = document.getElementById("btn-mode-sequence");
	const btnModeSingle = document.getElementById("btn-mode-single");

	const langSelect = document.getElementById(
		"select-lang",
	) as HTMLSelectElement | null;
	const soundSelect = document.getElementById(
		"select-sound",
	) as HTMLSelectElement | null;
	const paperSelect = document.getElementById(
		"select-paper",
	) as HTMLSelectElement | null;
	const paperModeNote = document.getElementById("paper-mode-note");
	const markerSelect = document.getElementById(
		"select-marker",
	) as HTMLSelectElement | null;
	const bgModeSelect = document.getElementById(
		"select-bgmode",
	) as HTMLSelectElement | null;
	const customBgEl = document.getElementById(
		"custom-bg",
	) as HTMLTextAreaElement | null;

	const cutsSlider = document.getElementById(
		"range-cuts",
	) as HTMLInputElement | null;
	const cutsVal = document.getElementById("val-cuts");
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
		renderFrame(
			ctx,
			canvas.width,
			canvas.height,
			cfg,
			layouts,
			pausedElapsed,
			false,
		);
	}

	function updateDownloadButtonLabel(): void {
		if (!downloadBtn || isExporting) return;
		downloadBtn.textContent = `Download Free MP4 (${cfg.resolution} · No Watermark)`;
	}

	function updateDownloadAvailability(): void {
		if (!downloadBtn) return;
		if (isExporting) {
			downloadBtn.disabled = true;
			return;
		}
		if (cfg.sequenceMode) {
			const validLines = getValidSequenceLines(cfg.sequenceLines);
			downloadBtn.disabled = validLines.length === 0;
			if (seqLineCountEl) {
				seqLineCountEl.textContent = `${Math.min(6, validLines.length)}/6 lines`;
				seqLineCountEl.classList.toggle("warn", validLines.length > 6 || validLines.length === 0);
			}
			if (seqLimitHintEl) {
				seqLimitHintEl.style.display = validLines.length > 6 ? "" : "none";
			}
		} else {
			downloadBtn.disabled = cfg.phrase.trim().length === 0;
		}
		updateDownloadButtonLabel();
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
		const tokens = tokenizeText(text, cfg.language);

		wordPillsEl.innerHTML = "";
		updateDownloadAvailability();
		if (!text) return;

		const isAllSelected =
			cfg.anchorStart === 0 && cfg.anchorEnd === text.length;
		if (!isAllSelected) {
			const matchedToken =
				tokens.find(
					(t) => t.start === cfg.anchorStart && t.end === cfg.anchorEnd,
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
			img.alt = `Saved cut preview for ${item.displayTitle || item.phrase}`;

			const info = document.createElement("div");
			info.className = "recent-info";
			const ph = document.createElement("div");
			ph.className = "recent-phrase";
			ph.textContent = item.displayTitle || item.phrase;
			const sub = document.createElement("div");
			sub.className = "recent-sub";
			sub.textContent = `${item.aspect} · ${item.resolution || "1080p"} · ${item.cutsPerSecond} cuts/s`;

			info.appendChild(ph);
			info.appendChild(sub);
			card.appendChild(img);
			card.appendChild(info);

			card.addEventListener("click", () => {
				cfg.sequenceMode = Boolean(item.sequenceMode);
				cfg.sequenceLines = item.sequenceLines || cfg.sequenceLines;
				cfg.phrase = item.phrase;
				cfg.highlightWord = item.highlightWord;
				cfg.anchorStart =
					typeof item.anchorStart === "number" ? item.anchorStart : -1;
				cfg.anchorEnd =
					typeof item.anchorEnd === "number" ? item.anchorEnd : -1;
				cfg.aspect = item.aspect;
				cfg.resolution = item.resolution || "1080p";
				cfg.fps = item.fps || 30;
				cfg.cutsPerSecond = item.cutsPerSecond;
				cfg.duration = item.duration || 3.0;
				cfg.zoom = typeof item.zoom === "number" ? item.zoom : 1.35;
				cfg.blur = typeof item.blur === "number" ? item.blur : 0.8;
				cfg.paperTheme = item.paperTheme || "mixed";
				cfg.highlightColor = item.highlightColor || "#FFE548";
				cfg.markerStyle = item.markerStyle || "highlighter";
				cfg.backgroundMode = item.backgroundMode || "paper";
				cfg.language = item.language || "auto";
				cfg.sound = item.sound || "paper";

				phraseInput.value = cfg.phrase;
				if (seqTextarea) seqTextarea.value = cfg.sequenceLines;
				userHasEditedPhrase = true;
				syncControlsToConfig();
				renderWordPills();
				rebuild();
				window.scrollTo({ top: 0, behavior: "smooth" });
			});
			grid.appendChild(card);
		}
	}

	function syncControlsToConfig(): void {
		if (singleWrap) singleWrap.style.display = cfg.sequenceMode ? "none" : "";
		if (seqWrap) seqWrap.style.display = cfg.sequenceMode ? "" : "none";
		if (seqTextarea && seqTextarea.value !== cfg.sequenceLines) {
			seqTextarea.value = cfg.sequenceLines;
		}

		// Sync active editorial style preset pill cleanly (NEVER leaves stale highlight!)
		document
			.querySelectorAll<HTMLButtonElement>("[data-style-preset]")
			.forEach((btn) => {
				const key = btn.dataset.stylePreset || "";
				const p = STYLE_PRESETS[key];
				const matches =
					Boolean(p) &&
					cfg.backgroundMode === p.backgroundMode &&
					cfg.paperTheme === p.paperTheme &&
					cfg.markerStyle === p.markerStyle &&
					cfg.highlightColor.toLowerCase() === p.highlightColor.toLowerCase();
				btn.classList.toggle("active", matches);
			});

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
					b.dataset.color?.toLowerCase() === cfg.highlightColor.toLowerCase(),
				),
			);
		document
			.querySelectorAll<HTMLButtonElement>("[data-speed-cuts]")
			.forEach((b) =>
				b.classList.toggle(
					"active",
					Number(b.dataset.speedCuts) === cfg.cutsPerSecond,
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

		if (paperSelect) {
			paperSelect.value = cfg.paperTheme;
			paperSelect.disabled = cfg.backgroundMode !== "paper";
		}
		if (paperModeNote) {
			paperModeNote.style.display = cfg.backgroundMode !== "paper" ? "" : "none";
		}
		if (soundSelect) soundSelect.value = cfg.sound;
		if (markerSelect) markerSelect.value = cfg.markerStyle;
		if (bgModeSelect) bgModeSelect.value = cfg.backgroundMode;
		if (langSelect) langSelect.value = cfg.language;
		if (customBgEl && customBgEl.value !== cfg.customBackground) {
			customBgEl.value = cfg.customBackground;
		}
		if (safeZoneBtn) {
			safeZoneBtn.classList.toggle("active", cfg.showSafeZone);
		}
		if (charCountEl) {
			charCountEl.textContent = `${cfg.phrase.length}/40`;
			charCountEl.classList.toggle("warn", cfg.phrase.length >= 40);
		}
		updateDownloadAvailability();
	}

	function buildShareUrl(): string {
		const u = new URL(window.location.href);
		u.search = "";
		if (cfg.sequenceMode) {
			u.searchParams.set("mode", "seq");
			u.searchParams.set("lines", cfg.sequenceLines);
		} else {
			u.searchParams.set("p", cfg.phrase);
			const trimmed = cfg.phrase.trim();
			if (cfg.anchorStart === 0 && cfg.anchorEnd === trimmed.length) {
				u.searchParams.set("all", "1");
			} else {
				u.searchParams.set("h", cfg.highlightWord);
				if (cfg.anchorStart >= 0 && cfg.anchorEnd > cfg.anchorStart) {
					u.searchParams.set("as", String(cfg.anchorStart));
					u.searchParams.set("ae", String(cfg.anchorEnd));
				}
			}
		}
		u.searchParams.set("ar", cfg.aspect);
		u.searchParams.set("cps", String(cfg.cutsPerSecond));
		u.searchParams.set("dur", String(cfg.duration));
		u.searchParams.set("theme", cfg.paperTheme);
		u.searchParams.set("mk", cfg.markerStyle);
		u.searchParams.set("col", cfg.highlightColor);
		if (cfg.backgroundMode !== "paper") {
			u.searchParams.set("bg", cfg.backgroundMode);
		}
		if (cfg.resolution !== "1080p") u.searchParams.set("res", cfg.resolution);
		if (cfg.fps !== 30) u.searchParams.set("fps", String(cfg.fps));
		if (cfg.language !== "auto") u.searchParams.set("lang", cfg.language);
		if (cfg.sound !== "paper") u.searchParams.set("sfx", cfg.sound);
		if (Math.abs(cfg.zoom - 1.35) > 0.01) {
			u.searchParams.set("zoom", cfg.zoom.toFixed(2));
		}
		if (Math.abs(cfg.blur - 0.8) > 0.05) {
			u.searchParams.set("blur", cfg.blur.toFixed(1));
		}
		return u.toString();
	}

	// Progressive disclosure: Single Phrase <-> Multi-line script (preserves user's typed phrase!)
	btnModeSequence?.addEventListener("click", () => {
		savedSingleDuration = cfg.duration;
		cfg.sequenceMode = true;
		if (userHasEditedPhrase && cfg.phrase.trim()) {
			const lines = getValidSequenceLines(cfg.sequenceLines);
			const pinned =
				cfg.highlightWord && cfg.highlightWord !== cfg.phrase.trim()
					? cfg.phrase.replace(cfg.highlightWord, `*${cfg.highlightWord}*`)
					: cfg.phrase;
			if (!lines[0]?.includes(cfg.phrase.trim())) {
				cfg.sequenceLines = [pinned, ...lines.slice(1)].join("\n");
			}
		}
		if (cfg.duration < 3.5) cfg.duration = 4.5;
		syncControlsToConfig();
		rebuild();
		seqTextarea?.focus();
	});

	btnModeSingle?.addEventListener("click", () => {
		cfg.sequenceMode = false;
		cfg.duration = savedSingleDuration;
		syncControlsToConfig();
		renderWordPills();
		rebuild();
		phraseInput.focus();
	});

	seqTextarea?.addEventListener("input", () => {
		cfg.sequenceLines = seqTextarea.value;
		updateDownloadAvailability();
		rebuild();
	});

	// Style Preset Chips (4 pure visual styles)
	document
		.querySelectorAll<HTMLButtonElement>("[data-style-preset]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				const key = btn.dataset.stylePreset || "";
				const preset = STYLE_PRESETS[key];
				if (!preset) return;
				Object.assign(cfg, preset);
				syncControlsToConfig();
				rebuild();
			});
		});

	// Auto-select default phrase on first focus so users can type immediately in 1 keystroke!
	phraseInput.addEventListener("focus", () => {
		if (!userHasEditedPhrase && phraseInput.value.trim() === defaultPhrase) {
			phraseInput.select();
		}
	});

	phraseInput.addEventListener("input", () => {
		userHasEditedPhrase = true;
		cfg.phrase = phraseInput.value.slice(0, 40);
		cfg.anchorStart = -1;
		cfg.anchorEnd = -1;
		if (charCountEl) {
			charCountEl.textContent = `${cfg.phrase.length}/40`;
			charCountEl.classList.toggle("warn", cfg.phrase.length >= 40);
		}
		renderWordPills();
		rebuild();
	});

	// Keyboard shortcuts: `/` focuses active input (works in Multi-Beat too!), Space toggles play/pause
	document.addEventListener("keydown", (e) => {
		const activeTag = document.activeElement?.tagName;
		const typing =
			activeTag === "INPUT" ||
			activeTag === "TEXTAREA" ||
			activeTag === "SELECT";
		if (e.key === "/" && !typing) {
			e.preventDefault();
			if (cfg.sequenceMode && seqTextarea) {
				seqTextarea.focus();
			} else {
				phraseInput.focus();
				phraseInput.select();
			}
		} else if (
			e.key === " " &&
			!typing &&
			document.activeElement?.tagName !== "BUTTON"
		) {
			e.preventDefault();
			playPauseBtn?.click();
		}
	});

	document
		.querySelectorAll<HTMLButtonElement>("[data-aspect]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				const nextAr = btn.dataset.aspect;
				if (nextAr === "9:16" || nextAr === "1:1" || nextAr === "16:9") {
					cfg.aspect = nextAr;
					syncControlsToConfig();
					rebuild();
				}
			});
		});

	document
		.querySelectorAll<HTMLButtonElement>("[data-res]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.resolution = btn.dataset.res === "4K" ? "4K" : "1080p";
				syncControlsToConfig();
				syncCanvasSize();
			});
		});

	document
		.querySelectorAll<HTMLButtonElement>("[data-fps]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.fps = Number(btn.dataset.fps) === 60 ? 60 : 30;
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

	document
		.querySelectorAll<HTMLButtonElement>("[data-speed-cuts]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.cutsPerSecond = Number(btn.dataset.speedCuts) || 12;
				syncControlsToConfig();
				rebuild();
			});
		});

	langSelect?.addEventListener("change", () => {
		cfg.language = (langSelect.value as LangCode) || "auto";
		renderWordPills();
		rebuild();
	});

	soundSelect?.addEventListener("change", async () => {
		cfg.sound = (soundSelect.value as SoundType) || "paper";
		if (cfg.sound !== "none") {
			await unlockAudio();
			playSingleCutSfx(cfg.sound, 1);
		}
	});

	paperSelect?.addEventListener("change", () => {
		cfg.paperTheme = (paperSelect.value as PaperTheme) || "mixed";
		syncControlsToConfig();
		rebuild();
	});

	markerSelect?.addEventListener("change", () => {
		cfg.markerStyle = (markerSelect.value as MarkerStyle) || "highlighter";
		syncControlsToConfig();
		renderStaticCurrentFrame();
	});

	bgModeSelect?.addEventListener("change", () => {
		const prevBg = cfg.backgroundMode;
		cfg.backgroundMode = (bgModeSelect.value as BackgroundMode) || "paper";
		// Auto-restore natural editorial depth blur when returning from Green Screen / White Multiply
		if (cfg.backgroundMode === "paper" && prevBg !== "paper" && cfg.blur === 0) {
			cfg.blur = 0.8;
		}
		syncControlsToConfig();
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

	durSlider?.addEventListener("input", () => {
		cfg.duration = Number(durSlider.value) || 3;
		if (!cfg.sequenceMode) savedSingleDuration = cfg.duration;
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

	const copyResetTimers = new WeakMap<HTMLElement, number>();
	const handleCopyPreset = async (targetBtn: HTMLElement | null) => {
		const url = buildShareUrl();
		try {
			await navigator.clipboard.writeText(url);
			if (targetBtn) {
				if (!targetBtn.dataset.origLabel) {
					targetBtn.dataset.origLabel = targetBtn.textContent || "Copy Share Link";
				}
				const existing = copyResetTimers.get(targetBtn);
				if (existing) clearTimeout(existing);
				targetBtn.textContent = "Link Copied ✓";
				const tid = window.setTimeout(() => {
					targetBtn.textContent = targetBtn.dataset.origLabel || "Copy Share Link";
					copyResetTimers.delete(targetBtn);
				}, 1800);
				copyResetTimers.set(targetBtn, tid);
			}
		} catch {
			window.prompt("Copy your share link:", url);
		}
	};

	// Post-export quick actions
	document.getElementById("post-copy-link")?.addEventListener("click", (e) => {
		void handleCopyPreset(e.currentTarget as HTMLElement);
	});
	document.getElementById("post-switch-169")?.addEventListener("click", () => {
		cfg.aspect = cfg.aspect === "16:9" ? "9:16" : "16:9";
		syncControlsToConfig();
		rebuild();
	});
	document.getElementById("post-greenscreen")?.addEventListener("click", () => {
		const nextBg: BackgroundMode =
			cfg.backgroundMode === "greenscreen" ? "paper" : "greenscreen";
		cfg.backgroundMode = nextBg;
		if (nextBg === "paper" && cfg.blur === 0) cfg.blur = 0.8;
		syncControlsToConfig();
		renderStaticCurrentFrame();
	});
	document.getElementById("post-cover-png")?.addEventListener("click", () => {
		// Export cover PNG at exact full output resolution (1080p or 4K), matching exported video 1:1!
		const dims = getDimensions(cfg.aspect, cfg.resolution);
		const hdCanvas = document.createElement("canvas");
		hdCanvas.width = dims.width;
		hdCanvas.height = dims.height;
		const hctx = hdCanvas.getContext("2d");
		if (!hctx) return;
		renderFrame(
			hctx,
			hdCanvas.width,
			hdCanvas.height,
			cfg,
			layouts,
			pausedElapsed,
			true,
		);
		const beats = parseSequenceBeats(cfg);
		const primaryWord = cfg.sequenceMode
			? beats[0]?.highlightWord || beats[0]?.phrase || "matchcut"
			: cfg.highlightWord || cfg.phrase;
		const slug = buildSafeSlug(primaryWord);
		const a = document.createElement("a");
		a.href = hdCanvas.toDataURL("image/png");
		a.download = `${slug}-cover-${cfg.resolution}-textmatchlab.png`;
		document.body.appendChild(a);
		a.click();
		a.remove();
	});

	// Example prompt cards (cleanly resets backgroundMode & blur so Green Screen never bleeds in!)
	document
		.querySelectorAll<HTMLButtonElement>("[data-example-phrase]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.sequenceMode = false;
				cfg.backgroundMode = "paper";
				cfg.blur = 0.8;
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
				userHasEditedPhrase = true;
				syncControlsToConfig();
				renderWordPills();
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
		if (cfg.sequenceMode && getValidSequenceLines(cfg.sequenceLines).length === 0) {
			return;
		}

		// Lock immutable snapshot BEFORE async export so mid-render edits never corrupt filename/recents!
		const snapCfg: MatchCutConfig = { ...cfg };
		const snapLayouts: CutLayout[] = [...layouts];

		isExporting = true;
		stopLoop();
		exportAbort = new AbortController();
		downloadBtn.disabled = true;
		downloadBtn.textContent = "Rendering...";
		if (cancelBtn) cancelBtn.style.display = "";
		if (progressFill) progressFill.style.width = "0%";
		progressWrap?.classList.add("visible");
		postExportBar?.classList.remove("visible");

		try {
			const { blob, ext } = await exportVideo(
				snapCfg,
				snapLayouts,
				(pct, msg) => {
					if (progressFill) progressFill.style.width = `${pct}%`;
					if (progressText) progressText.textContent = msg;
				},
				exportAbort.signal,
			);

			const beats = parseSequenceBeats(snapCfg);
			const primaryLabel = snapCfg.sequenceMode
				? beats[0]?.highlightWord || beats[0]?.phrase || "sequence"
				: snapCfg.highlightWord || snapCfg.phrase;
			const slug = buildSafeSlug(primaryLabel);
			const filename = `${slug}-matchcut-${snapCfg.resolution}-textmatchlab.${ext}`;

			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = filename;
			document.body.appendChild(a);
			a.click();
			a.remove();
			setTimeout(() => URL.revokeObjectURL(url), 5000);

			// Generate compact 88x88 thumbnail on an ISOLATED offscreen canvas (never overwrites paused preview!)
			const prevDims = getPreviewDimensions(snapCfg.aspect);
			const snapCanvas = document.createElement("canvas");
			snapCanvas.width = prevDims.width;
			snapCanvas.height = prevDims.height;
			const sctx = snapCanvas.getContext("2d");
			let thumbData = "";
			if (sctx) {
				renderFrame(sctx, snapCanvas.width, snapCanvas.height, snapCfg, snapLayouts, 0, true);
				const thumbCanvas = document.createElement("canvas");
				thumbCanvas.width = 88;
				thumbCanvas.height = 88;
				const tctx = thumbCanvas.getContext("2d");
				if (tctx) {
					const side = Math.min(snapCanvas.width, snapCanvas.height);
					tctx.drawImage(
						snapCanvas,
						(snapCanvas.width - side) / 2,
						(snapCanvas.height - side) / 2,
						side,
						side,
						0,
						0,
						88,
						88,
					);
					thumbData = thumbCanvas.toDataURL("image/jpeg", 0.65);
				}
			}

			if (thumbData) {
				const displayTitle = snapCfg.sequenceMode
					? `${beats[0]?.phrase || "Multi-line"} (${beats.length} beats)`
					: snapCfg.phrase;
				saveRecent({
					id: String(Date.now()),
					displayTitle,
					sequenceMode: snapCfg.sequenceMode,
					sequenceLines: snapCfg.sequenceLines,
					phrase: snapCfg.phrase,
					highlightWord: snapCfg.highlightWord,
					anchorStart: snapCfg.anchorStart,
					anchorEnd: snapCfg.anchorEnd,
					aspect: snapCfg.aspect,
					resolution: snapCfg.resolution,
					fps: snapCfg.fps,
					cutsPerSecond: snapCfg.cutsPerSecond,
					duration: snapCfg.duration,
					zoom: snapCfg.zoom,
					blur: snapCfg.blur,
					paperTheme: snapCfg.paperTheme,
					highlightColor: snapCfg.highlightColor,
					markerStyle: snapCfg.markerStyle,
					backgroundMode: snapCfg.backgroundMode,
					language: snapCfg.language,
					sound: snapCfg.sound,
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
				if (progressFill) progressFill.style.width = "0%";
				if (progressText) progressText.textContent = "Export cancelled.";
			} else {
				const msg = err instanceof Error ? err.message : String(err);
				if (progressText) progressText.textContent = `Export failed: ${msg}`;
			}
		} finally {
			isExporting = false;
			exportAbort = null;
			if (cancelBtn) cancelBtn.style.display = "none";
			updateDownloadAvailability();
			if (shouldRunLoop()) startLoop();
		}
	});

	// Power-efficient animation loop (stops completely when paused/hidden/off-screen)
	function tick(now: number): void {
		rafId = null;
		if (!shouldRunLoop()) return;
		try {
			if (startTs === null) {
				startTs = now - pausedElapsed * 1000;
			}
			const elapsed = Math.max(0, (now - startTs) / 1000) % cfg.duration;
			pausedElapsed = elapsed;
			renderFrame(
				ctx,
				canvas.width,
				canvas.height,
				cfg,
				layouts,
				elapsed,
				false,
			);
			const cutIdx = Math.floor((elapsed + 1e-6) * cfg.cutsPerSecond);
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
