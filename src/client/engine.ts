import { ArrayBufferTarget, Muxer } from "mp4-muxer";
import {
	getCorpusSentences,
	isCjkLang,
	MASTHEADS_BY_LANG,
	type LangCode,
} from "./corpus.ts";
import { renderSyncedTrack, type SoundType } from "./sfx.ts";

export type AspectRatio = "9:16" | "4:5" | "1:1" | "16:9";
export type Resolution = "720p" | "1080p" | "2K" | "4K";
export type ExportFormat = "mp4" | "webm-vp9" | "webm-vp8";
export type PaperTheme = "mixed" | "newsprint" | "vintage" | "book" | "dark";
export type MarkerStyle = "highlighter" | "circle" | "redacted" | "underline";
export type BackgroundMode = "paper" | "greenscreen" | "white";

export interface BeatItem {
	phrase: string;
	highlightWord: string;
	anchorStart?: number;
	anchorEnd?: number;
}

export interface MatchCutConfig {
	phrase: string;
	highlightWord: string;
	anchorStart: number;
	anchorEnd: number;
	sequenceMode: boolean;
	sequenceLines: string;
	aspect: AspectRatio;
	resolution: Resolution;
	fps: 24 | 30 | 60;
	format: ExportFormat;
	language: LangCode;
	sound: SoundType;
	cutsPerSecond: number;
	duration: number;
	zoom: number;
	blur: number;
	highlightColor: string;
	markerStyle: MarkerStyle;
	paperTheme: PaperTheme;
	backgroundMode: BackgroundMode;
	chromaticSplit: boolean;
	showSafeZone: boolean;
	customBackground: string;
	seed: number;
}

interface PaperPalette {
	bg: string;
	ink: string;
	muted: string;
	rule: string;
	grainAlpha: number;
	isDark: boolean;
}

const PALETTES: Record<Exclude<PaperTheme, "mixed">, PaperPalette[]> = {
	newsprint: [
		{ bg: "#F2ECE0", ink: "#191714", muted: "#585147", rule: "#C9BFA9", grainAlpha: 0.055, isDark: false },
		{ bg: "#ECE6D8", ink: "#1B1916", muted: "#5E574C", rule: "#C2B7A0", grainAlpha: 0.06, isDark: false },
	],
	vintage: [
		{ bg: "#E9DEC7", ink: "#241E16", muted: "#685C4B", rule: "#BFA988", grainAlpha: 0.075, isDark: false },
		{ bg: "#E3D5B8", ink: "#261F17", muted: "#6B5E4C", rule: "#B8A280", grainAlpha: 0.08, isDark: false },
	],
	book: [
		{ bg: "#F8F6F0", ink: "#141311", muted: "#5D5952", rule: "#DDD7CC", grainAlpha: 0.03, isDark: false },
		{ bg: "#F4F2EC", ink: "#171614", muted: "#625E57", rule: "#D4CEC2", grainAlpha: 0.035, isDark: false },
	],
	dark: [
		{ bg: "#171614", ink: "#F5F2EB", muted: "#A39C90", rule: "#3A3630", grainAlpha: 0.06, isDark: true },
		{ bg: "#1F1D1A", ink: "#F7F4EE", muted: "#ACA598", rule: "#433E37", grainAlpha: 0.065, isDark: true },
	],
};

const ALL_MIXED_PALETTES: PaperPalette[] = [
	...PALETTES.newsprint,
	...PALETTES.vintage,
	...PALETTES.book,
	PALETTES.dark[0],
];

const LATIN_FONTS = [
	'Georgia, "Times New Roman", serif',
	'"Times New Roman", Georgia, serif',
	'Palatino, "Palatino Linotype", Georgia, serif',
	'"Courier New", Courier, monospace',
	'-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
];

const CJK_FONTS = [
	'"Songti SC", "STSong", "Noto Serif CJK SC", "Hiragino Mincho ProN", Georgia, serif',
	'"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, sans-serif',
	'"Kaiti SC", "STKaiti", "BiauKai", Georgia, serif',
	'"Heiti SC", "STHeiti", "Hiragino Kaku Gothic ProN", sans-serif',
	'"FangSong", "STFangsong", "Courier New", monospace',
];

export interface CutLayout {
	palette: PaperPalette;
	font: string;
	fontWeight: number;
	italic: boolean;
	tiltDeg: number;
	scaleJitter: number;
	masthead: string;
	dateline: string;
	prefixText: string;
	suffixText: string;
	aboveLines: string[];
	belowLines: string[];
	showColumnRule: boolean;
	twoColumnSplit: boolean;
	markerSkew: number;
	markerPadX: number;
	markerPadY: number;
	grainSeed: number;
	isCjk: boolean;
}

function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function getDimensions(
	aspect: AspectRatio,
	resolution: Resolution,
): { width: number; height: number } {
	const shortSideMap: Record<Resolution, number> = {
		"720p": 720,
		"1080p": 1080,
		"2K": 1440,
		"4K": 2160,
	};
	const base = shortSideMap[resolution];
	let w = base;
	let h = base;
	if (aspect === "9:16") {
		w = base;
		h = Math.round((base * 16) / 9);
	} else if (aspect === "4:5") {
		w = base;
		h = Math.round((base * 5) / 4);
	} else if (aspect === "16:9") {
		w = Math.round((base * 16) / 9);
		h = base;
	}
	return { width: w & ~1, height: h & ~1 };
}

export function getPreviewDimensions(aspect: AspectRatio): {
	width: number;
	height: number;
} {
	if (aspect === "9:16") return { width: 450, height: 800 };
	if (aspect === "4:5") return { width: 480, height: 600 };
	if (aspect === "16:9") return { width: 800, height: 450 };
	return { width: 600, height: 600 };
}

export function parseSequenceBeats(cfg: MatchCutConfig): BeatItem[] {
	if (!cfg.sequenceMode) {
		return [
			{
				phrase: cfg.phrase.trim() || "Highlight a word",
				highlightWord: cfg.highlightWord,
				anchorStart: cfg.anchorStart,
				anchorEnd: cfg.anchorEnd,
			},
		];
	}
	const lines = cfg.sequenceLines
		.split(/\n+/)
		.map((l) => l.trim())
		.filter((l) => l.length > 0)
		.slice(0, 6);

	if (lines.length === 0) {
		return [
			{
				phrase: cfg.phrase.trim() || "Highlight a word",
				highlightWord: cfg.highlightWord,
				anchorStart: cfg.anchorStart,
				anchorEnd: cfg.anchorEnd,
			},
		];
	}

	return lines.map((line) => {
		// Support optional *word* syntax in sequence mode, else highlight last meaningful word
		const starMatch = /\*([^*]+)\*/.exec(line);
		if (starMatch) {
			const clean = line.replace(/\*/g, "");
			const start = line.indexOf("*");
			const hw = starMatch[1];
			return {
				phrase: clean,
				highlightWord: hw,
				anchorStart: start,
				anchorEnd: start + hw.length,
			};
		}
		const words = line.split(/\s+/).filter(Boolean);
		const last = words[words.length - 1] || line;
		const cleanWord = last.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "") || last;
		const idx = line.lastIndexOf(cleanWord);
		return {
			phrase: line,
			highlightWord: cleanWord,
			anchorStart: idx >= 0 ? idx : 0,
			anchorEnd: idx >= 0 ? idx + cleanWord.length : line.length,
		};
	});
}

export function buildCutSequence(cfg: MatchCutConfig): CutLayout[] {
	const beats = parseSequenceBeats(cfg);
	const samplePhrase = beats.map((b) => b.phrase).join(" ");
	const { sentences, resolvedLang } = getCorpusSentences(
		cfg.language,
		samplePhrase,
		cfg.customBackground,
	);
	const cjk = isCjkLang(resolvedLang);
	const fonts = cjk ? CJK_FONTS : LATIN_FONTS;
	const mastheads = MASTHEADS_BY_LANG[resolvedLang] ?? MASTHEADS_BY_LANG.en;

	const totalCuts = Math.max(
		8,
		Math.ceil(cfg.duration * cfg.cutsPerSecond) + 2,
	);
	const rand = mulberry32(cfg.seed);
	const palettePool =
		cfg.paperTheme === "mixed"
			? ALL_MIXED_PALETTES
			: PALETTES[cfg.paperTheme];

	const layouts: CutLayout[] = [];
	let prevFontIdx = -1;
	let prevPalIdx = -1;
	let sentCursor = Math.floor(rand() * sentences.length);

	const months = [
		"JAN",
		"FEB",
		"MAR",
		"APR",
		"MAY",
		"JUN",
		"JUL",
		"AUG",
		"SEP",
		"OCT",
		"NOV",
		"DEC",
	];

	const nextSentence = () => {
		const s = sentences[sentCursor % sentences.length];
		sentCursor += 1 + Math.floor(rand() * 2);
		return s;
	};

	for (let i = 0; i < totalCuts; i++) {
		let palIdx = Math.floor(rand() * palettePool.length);
		if (palettePool.length > 1 && palIdx === prevPalIdx) {
			palIdx = (palIdx + 1) % palettePool.length;
		}
		prevPalIdx = palIdx;

		let fontIdx = Math.floor(rand() * fonts.length);
		if (fontIdx === prevFontIdx) {
			fontIdx = (fontIdx + 1) % fonts.length;
		}
		prevFontIdx = fontIdx;

		const sAnchor = nextSentence();
		const splitAt = Math.floor(sAnchor.length * (0.3 + rand() * 0.4));
		let cutPos = splitAt;
		if (!cjk) {
			const spaceIdx = sAnchor.indexOf(" ", splitAt);
			if (spaceIdx > 4 && spaceIdx < sAnchor.length - 4) cutPos = spaceIdx;
		}
		const prefixText = sAnchor.slice(0, cutPos).trim();
		const suffixText = sAnchor.slice(cutPos).trim();

		const aboveLines: string[] = [];
		const belowLines: string[] = [];
		for (let l = 0; l < 10; l++) {
			aboveLines.push(nextSentence());
			belowLines.push(nextSentence());
		}

		const year = 1978 + Math.floor(rand() * 48);
		const day = 1 + Math.floor(rand() * 28);
		const vol = 14 + Math.floor(rand() * 140);
		const pageNo = 1 + Math.floor(rand() * 18);

		layouts.push({
			palette: palettePool[palIdx],
			font: fonts[fontIdx],
			fontWeight: rand() > 0.42 ? 700 : 400,
			italic: !cjk && rand() > 0.78,
			tiltDeg: (rand() - 0.5) * 2.8,
			scaleJitter: 0.98 + rand() * 0.05,
			masthead: mastheads[Math.floor(rand() * mastheads.length)],
			dateline: cjk
				? `第 ${vol} 期 · ${year}年${(i % 12) + 1}月${day}日 · A${pageNo}版`
				: `VOL. ${vol} · ${months[Math.floor(rand() * 12)]} ${day}, ${year} · PAGE A${pageNo}`,
			prefixText,
			suffixText,
			aboveLines,
			belowLines,
			showColumnRule: rand() > 0.35,
			twoColumnSplit: rand() > 0.48,
			markerSkew: (rand() - 0.5) * 0.036,
			markerPadX: 0.16 + rand() * 0.08,
			markerPadY: 0.14 + rand() * 0.07,
			grainSeed: Math.floor(rand() * 100000),
			isCjk: cjk,
		});
	}

	return layouts;
}

// 256x256 procedural paper fiber texture (reused across frames)
let grainCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement {
	if (grainCanvas) return grainCanvas;
	const size = 256;
	const c = document.createElement("canvas");
	c.width = size;
	c.height = size;
	const g = c.getContext("2d");
	if (g) {
		const img = g.createImageData(size, size);
		const rand = mulberry32(20261129);
		for (let i = 0; i < img.data.length; i += 4) {
			const v = rand() > 0.5 ? 245 : 15;
			img.data[i] = v;
			img.data[i + 1] = v;
			img.data[i + 2] = v;
			img.data[i + 3] = Math.floor(rand() * 34);
		}
		g.putImageData(img, 0, 0);
	}
	grainCanvas = c;
	return c;
}

function resolveMarkerColors(
	palette: PaperPalette,
	highlightColor: string,
	markerStyle: MarkerStyle,
	backgroundMode: BackgroundMode,
): { boxColor: string; textColor: string; useMultiply: boolean } {
	const hc = highlightColor.toLowerCase();
	if (markerStyle === "redacted") {
		return palette.isDark
			? { boxColor: "#F5F2EB", textColor: "#141311", useMultiply: false }
			: { boxColor: "#141311", textColor: "#FAF8F4", useMultiply: false };
	}
	// Fix P0: Dark paper + black highlighter auto-inverts to warm paper white block + black text
	if (palette.isDark && hc === "#141311") {
		return { boxColor: "#F5F2EB", textColor: "#141311", useMultiply: false };
	}
	if (hc === "#141311") {
		return { boxColor: "#141311", textColor: "#FAF8F4", useMultiply: false };
	}
	return {
		boxColor: highlightColor,
		textColor: "#141311",
		// Disable multiply on Green Screen so yellow highlighter stays pure bright yellow, not dark green!
		useMultiply:
			backgroundMode !== "greenscreen" &&
			!palette.isDark &&
			markerStyle === "highlighter",
	};
}

function splitBeatParts(beat: BeatItem): {
	before: string;
	anchor: string;
	after: string;
} {
	const p = beat.phrase.trim() || "Highlight a word";
	if (
		typeof beat.anchorStart === "number" &&
		typeof beat.anchorEnd === "number" &&
		beat.anchorStart >= 0 &&
		beat.anchorEnd > beat.anchorStart &&
		beat.anchorEnd <= p.length
	) {
		return {
			before: p.slice(0, beat.anchorStart),
			anchor: p.slice(beat.anchorStart, beat.anchorEnd),
			after: p.slice(beat.anchorEnd),
		};
	}
	const hw = beat.highlightWord.trim();
	if (!hw) return { before: "", anchor: p, after: "" };
	const idx = p.toLowerCase().indexOf(hw.toLowerCase());
	if (idx === -1) return { before: "", anchor: p, after: "" };
	return {
		before: p.slice(0, idx),
		anchor: p.slice(idx, idx + hw.length),
		after: p.slice(idx + hw.length),
	};
}

/**
 * Offscreen downsampled background layer cache — replaces 16x per-frame ctx.filter
 * calls with a single cached low-res drawImage (100% Safari compatible & 10-30x faster at 4K).
 */
interface BgCache {
	key: string;
	canvas: HTMLCanvasElement;
}
let bgCache: BgCache | null = null;

function getBlurredBgCanvas(
	width: number,
	height: number,
	layout: CutLayout,
	fontSize: number,
	lineHeight: number,
	blur: number,
	leftFiller: string,
	rightFiller: string,
	anchorCenterOffsetL: number,
	anchorCenterOffsetR: number,
	fontSpec: string,
	cacheKey: string,
): HTMLCanvasElement {
	if (bgCache && bgCache.key === cacheKey) return bgCache.canvas;

	// Scale down proportionally to blur amount for natural, fast, cross-browser optical blur
	const scale =
		blur <= 0.05 ? 1 : Math.max(0.18, 1 / (1 + blur * 1.45));
	const bw = Math.max(64, Math.round(width * scale));
	const bh = Math.max(64, Math.round(height * scale));

	const off = document.createElement("canvas");
	off.width = bw;
	off.height = bh;
	const octx = off.getContext("2d");
	if (!octx) return off;

	const { palette } = layout;
	octx.scale(scale, scale);
	octx.translate(width * 0.5, height * 0.5);

	const minDim = Math.min(width, height);
	const bodyFontSpec = `400 ${Math.round(fontSize * 0.86)}px ${layout.font}`;

	// Reserve clean top header band accounting for default zoom (~1.35x) so masthead ALWAYS stays inside visible top 10-18%
	const mastRuleY = -height * 0.31;
	const maxAboveRows = Math.min(
		6,
		Math.max(1, Math.floor((Math.abs(mastRuleY) - lineHeight * 1.15) / lineHeight)),
	);
	const maxBelowRows = Math.min(
		9,
		Math.max(2, Math.ceil((height * 0.54) / lineHeight)),
	);

	octx.strokeStyle = palette.rule;
	octx.lineWidth = Math.max(1, minDim * 0.002);
	octx.textBaseline = "middle";

	octx.beginPath();
	octx.moveTo(-width * 0.44, mastRuleY);
	octx.lineTo(width * 0.44, mastRuleY);
	octx.stroke();

	octx.fillStyle = palette.muted;
	octx.globalAlpha = 0.72;
	octx.font = `700 ${Math.round(Math.max(11, minDim * 0.03))}px ${layout.font}`;
	octx.textAlign = "center";
	octx.fillText(layout.masthead, 0, mastRuleY - Math.max(12, minDim * 0.028));

	octx.font = `400 ${Math.round(Math.max(9, minDim * 0.019))}px monospace`;
	octx.globalAlpha = 0.58;
	octx.fillText(layout.dateline, 0, mastRuleY + Math.max(9, minDim * 0.018));

	if (layout.showColumnRule) {
		octx.globalAlpha = 0.32;
		octx.beginPath();
		octx.moveTo(-width * 0.39, mastRuleY + Math.max(18, minDim * 0.036));
		octx.lineTo(-width * 0.39, height * 0.52);
		octx.moveTo(width * 0.39, mastRuleY + Math.max(18, minDim * 0.036));
		octx.lineTo(width * 0.39, height * 0.52);
		octx.stroke();
	}

	// Dense multi-row editorial print filling above (strictly below masthead) & below center
	octx.font = bodyFontSpec;
	octx.fillStyle = palette.muted;
	octx.textAlign = "center";

	for (let r = 1; r <= Math.max(maxAboveRows, maxBelowRows); r++) {
		const fade = Math.max(0.18, 0.62 - r * 0.055);
		octx.globalAlpha = fade;
		const lineA = layout.aboveLines[(r - 1) % layout.aboveLines.length];
		const lineB = layout.belowLines[(r - 1) % layout.belowLines.length];
		const jitterX = (r % 2 === 0 ? 1 : -1) * minDim * 0.032;

		if (r <= maxAboveRows) {
			if (layout.twoColumnSplit && r > 1) {
				octx.textAlign = "right";
				octx.fillText(lineA, -minDim * 0.03, -r * lineHeight);
				octx.textAlign = "left";
				octx.fillText(lineB, minDim * 0.03, -r * lineHeight);
			} else {
				octx.textAlign = "center";
				octx.fillText(lineA, jitterX, -r * lineHeight);
			}
		}

		if (r <= maxBelowRows) {
			if (layout.twoColumnSplit && r > 1) {
				octx.textAlign = "right";
				octx.fillText(lineB, -minDim * 0.03, r * lineHeight);
				octx.textAlign = "left";
				octx.fillText(lineA, minDim * 0.03, r * lineHeight);
			} else {
				octx.textAlign = "center";
				octx.fillText(lineB, -jitterX, r * lineHeight);
			}
		}
	}

	// Muted outer background filler on the focal row (clearly separated from user phrase!)
	octx.font = fontSpec;
	octx.fillStyle = palette.muted;
	octx.globalAlpha = 0.36;
	if (leftFiller) {
		octx.textAlign = "right";
		octx.fillText(leftFiller, -anchorCenterOffsetL, 0);
	}
	if (rightFiller) {
		octx.textAlign = "left";
		octx.fillText(rightFiller, anchorCenterOffsetR, 0);
	}

	bgCache = { key: cacheKey, canvas: off };
	return off;
}

export function renderFrame(
	ctx: CanvasRenderingContext2D,
	width: number,
	height: number,
	cfg: MatchCutConfig,
	layouts: CutLayout[],
	timeSec: number,
	isExport = false,
): void {
	if (!layouts || layouts.length === 0) return;

	// Safe non-negative time and modulo (fixes P0 rAF negative timestamp crash!)
	const safeTime = Math.max(0, timeSec);
	const rawIdx = Math.floor(safeTime * cfg.cutsPerSecond);
	const cutIdx = ((rawIdx % layouts.length) + layouts.length) % layouts.length;
	const layout = layouts[cutIdx];
	if (!layout) return;

	const beats = parseSequenceBeats(cfg);
	const beatDur = cfg.duration / Math.max(1, beats.length);
	const beatIdx = Math.min(
		beats.length - 1,
		Math.floor(safeTime / Math.max(0.1, beatDur)),
	);
	const beat = beats[beatIdx];
	const { before, anchor, after } = splitBeatParts(beat);

	const { palette } = layout;
	const minDim = Math.min(width, height);
	const cx = width * 0.5;
	const cy = height * 0.5;

	// Smooth monotonic push-in zoom across the clip (no distracting random jump!)
	const progress = Math.min(1, safeTime / Math.max(0.5, cfg.duration));
	const eased = 1 - Math.pow(1 - progress, 2);
	const dynamicZoom = 1 + (cfg.zoom - 1) * (0.45 + 0.55 * eased);

	// 1. Background Fill (Paper vs Green Screen vs Pure White Multiply)
	ctx.save();
	if (cfg.backgroundMode === "greenscreen") {
		ctx.fillStyle = "#00FF00";
		ctx.fillRect(0, 0, width, height);
	} else if (cfg.backgroundMode === "white") {
		ctx.fillStyle = "#FFFFFF";
		ctx.fillRect(0, 0, width, height);
	} else {
		ctx.fillStyle = palette.bg;
		ctx.fillRect(0, 0, width, height);
	}

	// 2. Compute dynamic auto-fit fontSize using REAL ctx.measureText so neither anchor nor phrase clips!
	let fontSize = Math.round(minDim * 0.068);
	const buildFontSpec = (sz: number) =>
		`${layout.italic ? "italic " : ""}${layout.fontWeight} ${sz}px ${layout.font}`;

	ctx.font = buildFontSpec(fontSize);
	const anchorW0 = ctx.measureText(anchor).width;
	const beforeW0 = before ? ctx.measureText(before).width : 0;
	const afterW0 = after ? ctx.measureText(after).width : 0;
	const padX0 = fontSize * (layout.markerPadX + (layout.italic ? 0.12 : 0));

	// Keep the anchor + surrounding user phrase inside 82% width even at peak cfg.zoom!
	const peakZoom = Math.max(1, cfg.zoom, dynamicZoom);
	const maxHalfAllowed = (width * 0.41) / peakZoom;
	const neededHalf = Math.max(
		anchorW0 * 0.5 + padX0 * 1.4,
		anchorW0 * 0.5 + padX0 + Math.max(beforeW0, afterW0),
	);
	if (neededHalf > maxHalfAllowed && neededHalf > 0) {
		fontSize = Math.max(
			Math.max(8, Math.round(minDim * 0.016)),
			Math.floor(fontSize * (maxHalfAllowed / neededHalf)),
		);
	}

	const fontSpec = buildFontSpec(fontSize);
	const lineHeight = Math.round(fontSize * 1.52);

	ctx.font = fontSpec;
	const exactAnchorW = ctx.measureText(anchor).width;
	const exactBeforeW = before ? ctx.measureText(before).width : 0;
	const exactAfterW = after ? ctx.measureText(after).width : 0;
	const padX = fontSize * (layout.markerPadX + (layout.italic ? 0.14 : 0));
	const padY = fontSize * layout.markerPadY;
	const spaceGap = layout.isCjk ? fontSize * 0.14 : ctx.measureText(" ").width;

	const boxW = exactAnchorW + padX * 2.15;
	const boxH = fontSize * 1.14 + padY * 1.45;

	// Outer positions for muted background filler on focal row (guaranteed space after user phrase!)
	const leftFillerAnchor = exactAnchorW * 0.5 + padX + exactBeforeW + spaceGap * 1.35;
	const rightFillerAnchor = exactAnchorW * 0.5 + padX + exactAfterW + spaceGap * 1.35;

	// 3. Transform around optical center
	ctx.translate(cx, cy);
	ctx.rotate((layout.tiltDeg * Math.PI) / 180);
	ctx.scale(dynamicZoom, dynamicZoom);

	// 4. Draw cached blurred editorial background layer (only in paper mode)
	if (cfg.backgroundMode === "paper") {
		const cacheKey = `${width}x${height}:${cfg.seed}:${cutIdx}:${beatIdx}:${fontSize}:${cfg.blur.toFixed(1)}:${cfg.paperTheme}:${cfg.language}:${cfg.customBackground.length}:${Math.round(leftFillerAnchor)}:${Math.round(rightFillerAnchor)}`;
		const bgCanvas = getBlurredBgCanvas(
			width,
			height,
			layout,
			fontSize,
			lineHeight,
			cfg.blur,
			layout.prefixText,
			layout.suffixText,
			leftFillerAnchor,
			rightFillerAnchor,
			fontSpec,
			cacheKey,
		);
		ctx.save();
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(bgCanvas, -width * 0.5, -height * 0.5, width, height);
		ctx.restore();
	}

	// 5. Draw user's own non-highlighted phrase parts (crisp, high-contrast, never clipped!)
	ctx.font = fontSpec;
	ctx.textBaseline = "middle";
	const userInk =
		cfg.backgroundMode === "paper" ? palette.ink : "#141311";
	ctx.fillStyle = userInk;
	ctx.globalAlpha = 0.88;

	if (before) {
		ctx.textAlign = "right";
		ctx.fillText(before, -exactAnchorW * 0.5 - padX * 1.05, fontSize * 0.03);
	}
	if (after) {
		ctx.textAlign = "left";
		ctx.fillText(after, exactAnchorW * 0.5 + padX * 1.05, fontSize * 0.03);
	}
	ctx.globalAlpha = 1;

	// 6. Draw focal marker (Highlighter / Hand Circle / Redacted Bar / Double Underline)
	const effectivePalette: PaperPalette =
		cfg.backgroundMode === "paper"
			? palette
			: { ...palette, isDark: false, ink: "#141311" };
	const { boxColor, textColor, useMultiply } = resolveMarkerColors(
		effectivePalette,
		cfg.highlightColor,
		cfg.markerStyle,
		cfg.backgroundMode,
	);

	ctx.save();
	ctx.rotate(layout.markerSkew);
	const rx = -boxW * 0.5;
	const ry = -boxH * 0.5;
	const rCorner = Math.max(3, fontSize * 0.09);

	if (cfg.markerStyle === "highlighter" || cfg.markerStyle === "redacted") {
		if (useMultiply) ctx.globalCompositeOperation = "multiply";
		ctx.fillStyle = boxColor;
		ctx.beginPath();
		ctx.roundRect(rx, ry, boxW, boxH, rCorner);
		ctx.fill();

		// Subtle overlapping second marker pass for authentic analog stroke texture
		ctx.globalAlpha = 0.32;
		ctx.beginPath();
		ctx.roundRect(rx + 2, ry + 1.5, boxW - 3, boxH - 2, rCorner);
		ctx.fill();
		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = "source-over";
	} else if (cfg.markerStyle === "underline") {
		const barH = Math.max(4, fontSize * 0.16);
		ctx.fillStyle = boxColor;
		ctx.beginPath();
		ctx.roundRect(rx + padX * 0.3, boxH * 0.32, boxW - padX * 0.6, barH, 3);
		ctx.fill();
		ctx.globalAlpha = 0.65;
		ctx.beginPath();
		ctx.roundRect(rx + padX * 0.5, boxH * 0.32 + barH * 1.35, boxW - padX, barH * 0.55, 2);
		ctx.fill();
	} else if (cfg.markerStyle === "circle") {
		// Hand-drawn editorial oval loop around the anchor word
		ctx.strokeStyle = boxColor === "#FFE548" ? "#E11D48" : boxColor;
		ctx.lineWidth = Math.max(3, fontSize * 0.085);
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.ellipse(0, 0, boxW * 0.58, boxH * 0.66, -0.04, 0.15, Math.PI * 2.08);
		ctx.stroke();
		ctx.globalAlpha = 0.55;
		ctx.lineWidth = Math.max(2, fontSize * 0.045);
		ctx.beginPath();
		ctx.ellipse(2, -1, boxW * 0.55, boxH * 0.62, 0.03, 0.4, Math.PI * 2.25);
		ctx.stroke();
	}
	ctx.restore();

	// 7. Crisp focal anchor word (with optional subtle RGB chromatic split!)
	ctx.font = fontSpec;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const finalAnchorColor =
		cfg.markerStyle === "circle" || cfg.markerStyle === "underline"
			? userInk
			: textColor;

	if (cfg.chromaticSplit) {
		const shift = Math.max(1.2, fontSize * 0.035);
		ctx.save();
		ctx.globalAlpha = 0.45;
		ctx.fillStyle = "#FF2E63";
		ctx.fillText(anchor, -shift, fontSize * 0.03);
		ctx.fillStyle = "#08D9D6";
		ctx.fillText(anchor, shift, fontSize * 0.03);
		ctx.restore();
	}

	ctx.fillStyle = finalAnchorColor;
	ctx.fillText(anchor, 0, fontSize * 0.03);

	ctx.restore();

	// 8. Analog paper grain + soft editorial vignette (only in paper mode)
	if (cfg.backgroundMode === "paper") {
		const grain = getGrainCanvas();
		ctx.save();
		ctx.globalAlpha = palette.grainAlpha;
		const pat = ctx.createPattern(grain, "repeat");
		if (pat) {
			const ox = (layout.grainSeed % 256) - 128;
			const oy = ((layout.grainSeed * 7) % 256) - 128;
			ctx.translate(ox, oy);
			ctx.fillStyle = pat;
			ctx.fillRect(-ox, -oy, width + 256, height + 256);
		}
		ctx.restore();

		const grad = ctx.createRadialGradient(
			cx,
			cy,
			minDim * 0.28,
			cx,
			cy,
			Math.max(width, height) * 0.74,
		);
		grad.addColorStop(0, "rgba(0,0,0,0)");
		grad.addColorStop(
			1,
			palette.isDark ? "rgba(0,0,0,0.48)" : "rgba(25,20,12,0.22)",
		);
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, width, height);

		// Subtle editorial paper fold crease / studio directional light sheen
		const sheen = ctx.createLinearGradient(0, 0, width, height);
		if (palette.isDark) {
			sheen.addColorStop(0, "rgba(255,255,255,0.03)");
			sheen.addColorStop(0.49, "rgba(255,255,255,0)");
			sheen.addColorStop(0.51, "rgba(0,0,0,0.08)");
			sheen.addColorStop(1, "rgba(0,0,0,0.02)");
		} else {
			sheen.addColorStop(0, "rgba(255,255,255,0.09)");
			sheen.addColorStop(0.49, "rgba(255,255,255,0)");
			sheen.addColorStop(0.505, "rgba(45,35,20,0.045)");
			sheen.addColorStop(0.52, "rgba(255,255,255,0.04)");
			sheen.addColorStop(1, "rgba(30,22,12,0.03)");
		}
		ctx.fillStyle = sheen;
		ctx.fillRect(0, 0, width, height);
	}

	// 9. Optional TikTok / Reels Safe Zone guide (PREVIEW ONLY — never baked into export!)
	if (!isExport && cfg.showSafeZone && cfg.aspect === "9:16") {
		ctx.save();
		ctx.strokeStyle = "rgba(239, 68, 68, 0.78)";
		ctx.fillStyle = "rgba(239, 68, 68, 0.11)";
		ctx.lineWidth = 1.5;
		ctx.setLineDash([6, 4]);
		// Top UI zone (13%), bottom captions zone (24%), right action icons (16%)
		const topH = height * 0.13;
		const botH = height * 0.24;
		const rightW = width * 0.16;
		ctx.fillRect(0, 0, width, topH);
		ctx.fillRect(0, height - botH, width, botH);
		ctx.fillRect(width - rightW, topH, rightW, height - topH - botH);
		ctx.strokeRect(10, topH, width - rightW - 10, height - topH - botH);

		ctx.setLineDash([]);
		ctx.fillStyle = "rgba(239, 68, 68, 0.9)";
		ctx.font = `600 ${Math.max(11, Math.round(minDim * 0.025))}px monospace`;
		ctx.textAlign = "left";
		ctx.fillText("SAFE ZONE (PREVIEW ONLY)", 16, topH + 18);
		ctx.restore();
	}
}

async function pickH264Codec(
	width: number,
	height: number,
	fps: number,
	bitrate: number,
): Promise<{ codec: string; hardwareAcceleration?: HardwareAcceleration } | null> {
	if (typeof VideoEncoder === "undefined") return null;
	// Include Level 5.2 (avc1.640034) for 4K 60fps!
	const candidates = [
		"avc1.640034", // High L5.2 (4K60)
		"avc1.640033", // High L5.1 (4K30)
		"avc1.64002a", // High L4.2 (1080p60)
		"avc1.4d002a", // Main L4.2
		"avc1.42001f", // Baseline L3.1
	];
	const modes: (HardwareAcceleration | undefined)[] = [
		undefined,
		"prefer-software",
	];
	for (const hardwareAcceleration of modes) {
		for (const codec of candidates) {
			try {
				const res = await VideoEncoder.isConfigSupported({
					codec,
					width,
					height,
					bitrate,
					framerate: fps,
					hardwareAcceleration,
				});
				if (res.supported) return { codec, hardwareAcceleration };
			} catch {
				// try next
			}
		}
	}
	return null;
}

async function waitForQueueDrain(encoder: VideoEncoder, limit = 8): Promise<void> {
	if (encoder.encodeQueueSize < limit) return;
	await new Promise<void>((resolve) => {
		let settled = false;
		const done = () => {
			if (settled) return;
			settled = true;
			encoder.removeEventListener("dequeue", onDequeue);
			resolve();
		};
		const onDequeue = () => {
			if (encoder.encodeQueueSize < Math.max(2, limit >> 1)) done();
		};
		encoder.addEventListener("dequeue", onDequeue);
		// Safety timeout so we never hang if dequeue already fired
		setTimeout(done, 150);
	});
}

export async function exportVideo(
	rawCfg: MatchCutConfig,
	rawLayouts: CutLayout[],
	onProgress: (pct: number, label: string) => void,
	signal?: AbortSignal,
): Promise<{ blob: Blob; ext: "mp4" | "webm" }> {
	// Immutable snapshot prevents mid-export UI mutation race conditions
	const cfg: MatchCutConfig = { ...rawCfg };
	const layouts: CutLayout[] = [...rawLayouts];

	const { width, height } = getDimensions(cfg.aspect, cfg.resolution);
	const totalFrames = Math.round(cfg.duration * cfg.fps);

	const checkAborted = () => {
		if (signal?.aborted) throw new DOMException("Export cancelled", "AbortError");
	};

	if (cfg.format === "mp4") {
		const bitrate =
			width * height >= 3840 * 2160
				? 18_000_000
				: width * height >= 2000 * 1400
					? 12_000_000
					: 7_500_000;
		const chosen = await pickH264Codec(width, height, cfg.fps, bitrate);

		if (chosen && typeof VideoFrame !== "undefined") {
			let videoEncoder: VideoEncoder | null = null;
			let audioEncoder: AudioEncoder | null = null;

			try {
				onProgress(2, `Initializing ${width}×${height} MP4 encoder...`);
				const canvas = document.createElement("canvas");
				canvas.width = width;
				canvas.height = height;
				const ctx = canvas.getContext("2d");
				if (!ctx) throw new Error("2D canvas unavailable");

				const sampleRate = 48000;
				let useAudio = false;
				if (
					cfg.sound !== "none" &&
					typeof AudioEncoder !== "undefined" &&
					typeof AudioData !== "undefined"
				) {
					try {
						const aSup = await AudioEncoder.isConfigSupported({
							codec: "mp4a.40.2",
							numberOfChannels: 1,
							sampleRate,
							bitrate: 128_000,
						});
						useAudio = !!aSup.supported;
					} catch {
						useAudio = false;
					}
				}

				const target = new ArrayBufferTarget();
				const muxer = new Muxer({
					target,
					video: { codec: "avc", width, height },
					audio: useAudio
						? { codec: "aac", numberOfChannels: 1, sampleRate }
						: undefined,
					fastStart: "in-memory",
				});

				let encoderError: Error | null = null;
				videoEncoder = new VideoEncoder({
					output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
					error: (e) => {
						encoderError = e;
					},
				});
				videoEncoder.configure({
					codec: chosen.codec,
					width,
					height,
					bitrate,
					framerate: cfg.fps,
					hardwareAcceleration: chosen.hardwareAcceleration,
				});

				if (useAudio) {
					audioEncoder = new AudioEncoder({
						output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
						error: (e) => {
							encoderError = e;
						},
					});
					audioEncoder.configure({
						codec: "mp4a.40.2",
						numberOfChannels: 1,
						sampleRate,
						bitrate: 128_000,
					});
				}

				for (let f = 0; f < totalFrames; f++) {
					checkAborted();
					if (encoderError) throw encoderError;

					await waitForQueueDrain(videoEncoder, 8);
					const ts = Math.round((f * 1_000_000) / cfg.fps);
					const nextTs = Math.round(((f + 1) * 1_000_000) / cfg.fps);

					renderFrame(ctx, width, height, cfg, layouts, f / cfg.fps, true);
					const frame = new VideoFrame(canvas, {
						timestamp: ts,
						duration: nextTs - ts,
					});
					videoEncoder.encode(frame, { keyFrame: f % cfg.fps === 0 });
					frame.close();

					if (f % 4 === 0 || f === totalFrames - 1) {
						const pct = Math.round(((f + 1) / totalFrames) * 86) + 4;
						onProgress(
							pct,
							`Rendering frame ${f + 1} / ${totalFrames} (${cfg.resolution})...`,
						);
						await new Promise((r) => setTimeout(r, 0));
					}
				}

				if (useAudio && audioEncoder) {
					checkAborted();
					onProgress(92, "Encoding synced cut sound effects...");
					const pcm = renderSyncedTrack(
						cfg.sound,
						cfg.duration,
						cfg.cutsPerSecond,
						cfg.fps,
						sampleRate,
					);
					const chunkFrames = 4800;
					for (let offset = 0; offset < pcm.length; offset += chunkFrames) {
						checkAborted();
						if (encoderError) throw encoderError;
						const slice = new Float32Array(
							pcm.subarray(offset, Math.min(pcm.length, offset + chunkFrames)),
						);
						const audioData = new AudioData({
							format: "f32-planar",
							sampleRate,
							numberOfFrames: slice.length,
							numberOfChannels: 1,
							timestamp: Math.round((offset / sampleRate) * 1_000_000),
							data: slice,
						});
						audioEncoder.encode(audioData);
						audioData.close();
					}
					await audioEncoder.flush();
					if (encoderError) throw encoderError;
				}

				onProgress(97, "Finalizing MP4 container...");
				await videoEncoder.flush();
				if (encoderError) throw encoderError;
				muxer.finalize();

				return {
					blob: new Blob([target.buffer], { type: "video/mp4" }),
					ext: "mp4",
				};
			} catch (err) {
				if ((err as Error)?.name === "AbortError") throw err;
				// Automatic graceful fallback to MediaRecorder if hardware H.264 failed (e.g. vertical 4K)
				onProgress(10, "Hardware H.264 unavailable for this size — falling back to WebM...");
			} finally {
				if (videoEncoder && videoEncoder.state !== "closed") {
					try {
						videoEncoder.close();
					} catch {
						// ignore
					}
				}
				if (audioEncoder && audioEncoder.state !== "closed") {
					try {
						audioEncoder.close();
					} catch {
						// ignore
					}
				}
			}
		}
	}

	// MediaRecorder fallback WITH synced Web Audio track + error handling + Safari MP4 probe
	checkAborted();
	onProgress(5, `Preparing browser recording (${width}×${height})...`);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("2D canvas unavailable");

	const mimeCandidates =
		cfg.format === "webm-vp8"
			? ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp8", "video/webm", "video/mp4"]
			: [
					"video/webm;codecs=vp9,opus",
					"video/webm;codecs=vp9",
					"video/webm;codecs=vp8,opus",
					"video/webm",
					"video/mp4",
				];
	const mimeType = mimeCandidates.find(
		(m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m),
	);
	if (!mimeType) {
		throw new Error("This browser does not support client-side video recording.");
	}
	const isMp4Fallback = mimeType.includes("mp4");

	const videoStream = canvas.captureStream(cfg.fps);
	const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];

	let recAudioCtx: AudioContext | null = null;
	if (cfg.sound !== "none" && typeof AudioContext !== "undefined") {
		try {
			recAudioCtx = new AudioContext({ sampleRate: 48000 });
			if (recAudioCtx.state === "suspended") {
				await recAudioCtx.resume();
			}
			const dest = recAudioCtx.createMediaStreamDestination();
			const pcm = renderSyncedTrack(
				cfg.sound,
				cfg.duration,
				cfg.cutsPerSecond,
				cfg.fps,
				recAudioCtx.sampleRate,
			);
			const buf = recAudioCtx.createBuffer(1, pcm.length, recAudioCtx.sampleRate);
			buf.getChannelData(0).set(pcm);
			const src = recAudioCtx.createBufferSource();
			src.buffer = buf;
			src.connect(dest);
			tracks.push(...dest.stream.getAudioTracks());
			src.start(recAudioCtx.currentTime + 0.04);
		} catch {
			// continue silently if audio stream unsupported
		}
	}

	const combined = new MediaStream(tracks);
	const chunks: Blob[] = [];
	const recorder = new MediaRecorder(combined, {
		mimeType,
		videoBitsPerSecond: 8_000_000,
	});
	recorder.ondataavailable = (ev) => {
		if (ev.data.size > 0) chunks.push(ev.data);
	};

	const finished = new Promise<Blob>((resolve, reject) => {
		recorder.onstop = () =>
			resolve(
				new Blob(chunks, {
					type: isMp4Fallback ? "video/mp4" : "video/webm",
				}),
			);
		recorder.onerror = (ev) =>
			reject(new Error(`Recorder error: ${String((ev as unknown as { error?: Error }).error?.message || "unknown")}`));
	});

	try {
		recorder.start();
		const frameMs = 1000 / cfg.fps;
		const started = performance.now();

		for (let f = 0; f < totalFrames; f++) {
			checkAborted();
			renderFrame(ctx, width, height, cfg, layouts, f / cfg.fps, true);
			if (f % 3 === 0 || f === totalFrames - 1) {
				const pct = Math.round(((f + 1) / totalFrames) * 88) + 8;
				onProgress(pct, `Recording frame ${f + 1} / ${totalFrames}...`);
			}
			const wait = started + (f + 1) * frameMs - performance.now();
			if (wait > 0) {
				await new Promise((r) => setTimeout(r, wait));
			}
		}

		if (recorder.state !== "inactive") recorder.stop();
		const blob = await finished;
		onProgress(100, "Export ready");
		return { blob, ext: isMp4Fallback ? "mp4" : "webm" };
	} finally {
		if (recorder.state !== "inactive") {
			try {
				recorder.stop();
			} catch {
				// ignore
			}
		}
		for (const t of tracks) t.stop();
		if (recAudioCtx) {
			void recAudioCtx.close();
		}
	}
}
