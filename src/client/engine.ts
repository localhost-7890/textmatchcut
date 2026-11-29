import { ArrayBufferTarget, Muxer } from "mp4-muxer";
import {
	BYLINES_BY_LANG,
	detectLanguage,
	getCorpusSentences,
	isCjkLang,
	MASTHEADS_BY_LANG,
	type LangCode,
} from "./corpus.ts";
import { renderSyncedTrack, type SoundType } from "./sfx.ts";

export type AspectRatio = "9:16" | "1:1" | "16:9";
export type Resolution = "1080p" | "4K";
export type PaperTheme = "mixed" | "newsprint" | "vintage" | "book" | "dark";
export type MarkerStyle = "highlighter" | "circle" | "redacted" | "underline";
export type BackgroundMode = "paper" | "greenscreen" | "white";
export type LayoutVariant = "headline" | "pullquote" | "article" | "broadsheet";

export interface WordToken {
	text: string;
	start: number;
	end: number;
}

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
	fps: 30 | 60;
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
		{ bg: "#F2ECE0", ink: "#191714", muted: "#524B41", rule: "#C5BAA3", grainAlpha: 0.065, isDark: false },
		{ bg: "#ECE5D7", ink: "#1C1915", muted: "#595247", rule: "#BFB39B", grainAlpha: 0.072, isDark: false },
	],
	vintage: [
		{ bg: "#E8DCC4", ink: "#241D15", muted: "#625645", rule: "#B9A27E", grainAlpha: 0.088, isDark: false },
		{ bg: "#E1D3B5", ink: "#261E16", muted: "#665947", rule: "#B09976", grainAlpha: 0.095, isDark: false },
	],
	book: [
		{ bg: "#F7F5EE", ink: "#151412", muted: "#58544D", rule: "#D8D1C4", grainAlpha: 0.042, isDark: false },
		{ bg: "#F2EFE8", ink: "#181715", muted: "#5E5A52", rule: "#CFC8BA", grainAlpha: 0.048, isDark: false },
	],
	dark: [
		{ bg: "#171614", ink: "#F4F1EA", muted: "#A19A8E", rule: "#3B3731", grainAlpha: 0.065, isDark: true },
		{ bg: "#1F1D19", ink: "#F7F4ED", muted: "#AAA396", rule: "#443F38", grainAlpha: 0.072, isDark: true },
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

const LAYOUT_VARIANTS: LayoutVariant[] = [
	"headline",
	"pullquote",
	"article",
	"broadsheet",
];

export interface CutLayout {
	seqId: number;
	variant: LayoutVariant;
	palette: PaperPalette;
	font: string;
	bodyFont: string;
	fontWeight: number;
	italic: boolean;
	tiltDeg: number;
	masthead: string;
	dateline: string;
	byline: string;
	prefixText: string;
	suffixText: string;
	aboveLines: string[];
	belowLines: string[];
	markerSkew: number;
	markerPadX: number;
	markerPadY: number;
	grainSeed: number;
	creaseMode: number;
	isCjk: boolean;
}

let nextSeqId = 1;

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

/**
 * Unified word tokenizer supporting CJK (even when background language is forced to English)
 * and Latin scripts with clean punctuation stripping.
 */
export function tokenizeText(text: string, lang: LangCode): WordToken[] {
	const trimmed = text.trim();
	if (!trimmed) return [];
	const hasCjkChars = /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(trimmed);
	const resolved =
		hasCjkChars || lang === "auto" ? detectLanguage(trimmed) : lang;

	if (
		(hasCjkChars || isCjkLang(resolved)) &&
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

export function getValidSequenceLines(raw: string): string[] {
	return raw
		.split(/\n+/)
		.map((l) => l.trim())
		.filter((l) => l.replace(/\*/g, "").trim().length > 0);
}

export function getDimensions(
	aspect: AspectRatio,
	resolution: Resolution,
): { width: number; height: number } {
	const base = resolution === "4K" ? 2160 : 1080;
	let w = base;
	let h = base;
	if (aspect === "9:16") {
		w = base;
		h = Math.round((base * 16) / 9);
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

	const lines = getValidSequenceLines(cfg.sequenceLines).slice(0, 6);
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
		// Match *word* where inside is non-empty and starts with non-whitespace
		const starMatch = /\*([^\s*][^*]*?)\*/.exec(line);
		if (starMatch && starMatch[1].trim().length > 0) {
			const matchStart = starMatch.index;
			const matchEnd = matchStart + starMatch[0].length;
			const beforeRaw = line.slice(0, matchStart);
			const hw = starMatch[1].trim();
			const afterRaw = line.slice(matchEnd);
			const clean = `${beforeRaw}${hw}${afterRaw}`;
			const anchorStart = beforeRaw.length;
			return {
				phrase: clean,
				highlightWord: hw,
				anchorStart,
				anchorEnd: anchorStart + hw.length,
			};
		}

		const cleanLine = line.replace(/\*/g, "").trim();
		const tokens = tokenizeText(cleanLine, cfg.language);
		if (tokens.length > 0) {
			const lastTok = tokens[tokens.length - 1];
			return {
				phrase: cleanLine,
				highlightWord: lastTok.text,
				anchorStart: lastTok.start,
				anchorEnd: lastTok.end,
			};
		}
		return {
			phrase: cleanLine,
			highlightWord: cleanLine,
			anchorStart: 0,
			anchorEnd: cleanLine.length,
		};
	});
}

export function buildCutSequence(cfg: MatchCutConfig): CutLayout[] {
	const seqId = nextSeqId++;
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
	const bylines = BYLINES_BY_LANG[resolvedLang] ?? BYLINES_BY_LANG.en;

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
	let prevVariantIdx = -1;
	let sentCursor = Math.floor(rand() * sentences.length);

	const months = [
		"JAN", "FEB", "MAR", "APR", "MAY", "JUN",
		"JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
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

		let varIdx = Math.floor(rand() * LAYOUT_VARIANTS.length);
		if (varIdx === prevVariantIdx) {
			varIdx = (varIdx + 1) % LAYOUT_VARIANTS.length;
		}
		prevVariantIdx = varIdx;
		const variant = LAYOUT_VARIANTS[varIdx];

		// Clean word-boundary split for article inline context (never chops words in half!)
		const sAnchor = nextSentence();
		let prefixText = "";
		let suffixText = "";
		if (cjk) {
			const splitAt = Math.max(6, Math.floor(sAnchor.length * 0.45));
			prefixText = sAnchor.slice(0, splitAt).trim();
			suffixText = sAnchor.slice(splitAt).trim();
		} else {
			const words = sAnchor.split(/\s+/).filter(Boolean);
			const mid = Math.max(2, Math.floor(words.length * 0.48));
			prefixText = words.slice(0, mid).join(" ");
			suffixText = words.slice(mid).join(" ");
		}

		const aboveLines: string[] = [];
		const belowLines: string[] = [];
		for (let l = 0; l < 14; l++) {
			aboveLines.push(nextSentence());
			belowLines.push(nextSentence());
		}

		const year = 1978 + Math.floor(rand() * 48);
		const day = 1 + Math.floor(rand() * 28);
		const vol = 14 + Math.floor(rand() * 140);
		const pageNo = 1 + Math.floor(rand() * 18);

		layouts.push({
			seqId,
			variant,
			palette: palettePool[palIdx],
			font: fonts[fontIdx],
			bodyFont: cjk ? CJK_FONTS[0] : LATIN_FONTS[i % 2],
			fontWeight: variant === "headline" || variant === "pullquote" ? 700 : rand() > 0.4 ? 700 : 400,
			italic: !cjk && (variant === "pullquote" ? true : rand() > 0.8),
			tiltDeg: (rand() - 0.5) * 2.4,
			masthead: mastheads[Math.floor(rand() * mastheads.length)],
			dateline: cjk
				? `第 ${vol} 期 · ${year}年${(i % 12) + 1}月${day}日 · A${pageNo}版`
				: `VOL. ${vol} · ${months[Math.floor(rand() * 12)]} ${day}, ${year} · PAGE A${pageNo}`,
			byline: bylines[Math.floor(rand() * bylines.length)],
			prefixText,
			suffixText,
			aboveLines,
			belowLines,
			markerSkew: (rand() - 0.5) * 0.028,
			markerPadX: 0.16 + rand() * 0.06,
			markerPadY: 0.13 + rand() * 0.05,
			grainSeed: Math.floor(rand() * 100000),
			creaseMode: Math.floor(rand() * 4),
			isCjk: cjk,
		});
	}

	return layouts;
}

// 256x256 procedural paper fiber texture (scaled proportionally to output resolution!)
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
			const v = rand() > 0.52 ? 248 : 20;
			img.data[i] = v;
			img.data[i + 1] = v - 2;
			img.data[i + 2] = v - 6;
			img.data[i + 3] = Math.floor(rand() * 44);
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
		// Default ink black inverts cleanly on dark paper; picking any color swatch tints the censor bar!
		if (hc === "#141311") {
			return palette.isDark
				? { boxColor: "#F5F2EB", textColor: "#141311", useMultiply: false }
				: { boxColor: "#141311", textColor: "#FAF8F4", useMultiply: false };
		}
		return {
			boxColor: highlightColor,
			textColor: hc === "#ff6b5b" ? "#FAF8F4" : "#141311",
			useMultiply: false,
		};
	}
	if (palette.isDark && hc === "#141311") {
		return { boxColor: "#F5F2EB", textColor: "#141311", useMultiply: false };
	}
	if (hc === "#141311") {
		return { boxColor: "#141311", textColor: "#FAF8F4", useMultiply: false };
	}
	return {
		boxColor: highlightColor,
		textColor: "#141311",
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
 * Draw authentic wrapped dense newspaper body columns inside a clean rectangular clip box
 * so background articles NEVER collide with the headline / pullquote / focal phrase.
 */
function drawNewspaperColumns(
	octx: CanvasRenderingContext2D,
	lines: string[],
	x: number,
	y: number,
	w: number,
	h: number,
	colCount: number,
	bodySize: number,
	bodyFont: string,
	inkColor: string,
	ruleColor: string,
	isCjk: boolean,
): void {
	if (h < bodySize * 1.4 || w < 40) return;
	octx.save();
	octx.beginPath();
	octx.rect(x, y, w, h);
	octx.clip();

	const gutter = Math.max(10, w * 0.045);
	const colW = (w - gutter * (colCount - 1)) / colCount;
	const rowH = bodySize * 1.38;
	octx.font = `400 ${bodySize}px ${bodyFont}`;
	octx.fillStyle = inkColor;
	octx.textBaseline = "top";
	octx.textAlign = "left";

	// Draw vertical column hairline rules between columns
	if (colCount > 1) {
		octx.strokeStyle = ruleColor;
		octx.lineWidth = Math.max(0.75, bodySize * 0.08);
		octx.globalAlpha = 0.55;
		for (let c = 1; c < colCount; c++) {
			const rx = x + c * colW + (c - 0.5) * gutter;
			octx.beginPath();
			octx.moveTo(rx, y + 2);
			octx.lineTo(rx, y + h - 2);
			octx.stroke();
		}
	}

	octx.globalAlpha = 0.78;
	const fullText = lines.join(isCjk ? "" : " ");
	let charCursor = 0;

	for (let c = 0; c < colCount; c++) {
		const cx = x + c * (colW + gutter);
		let cy = y;
		let lineCountInPara = 0;
		const indent = Math.round(bodySize * 1.1);

		while (cy + rowH * 0.5 < y + h) {
			const maxW = lineCountInPara === 0 ? colW - indent : colW;
			const startX = lineCountInPara === 0 ? cx + indent : cx;
			let lineStr = "";

			if (isCjk) {
				const estChars = Math.max(4, Math.floor(maxW / (bodySize * 1.02)));
				if (charCursor + estChars >= fullText.length) charCursor = 0;
				lineStr = fullText.slice(charCursor, charCursor + estChars);
				charCursor += estChars;
			} else {
				const slice = fullText.slice(charCursor) + " " + fullText;
				const words = slice.trim().split(/\s+/);
				let consumed = 0;
				let acc = "";
				for (const word of words) {
					const next = acc ? `${acc} ${word}` : word;
					if (octx.measureText(next).width > maxW && acc) break;
					acc = next;
					consumed += word.length + 1;
				}
				lineStr = acc;
				charCursor = (charCursor + Math.max(8, consumed)) % Math.max(1, fullText.length);
			}

			octx.fillText(lineStr, startX, cy);
			cy += rowH;
			lineCountInPara++;
			if (lineCountInPara >= 4) {
				cy += rowH * 0.35;
				lineCountInPara = 0;
			}
		}
	}

	octx.restore();
}

// Reusable scratch canvases for zero-GC Tilt-Shift optical depth-of-field composition
let sharpScratch: HTMLCanvasElement | null = null;
let blurScratch: HTMLCanvasElement | null = null;
let maskScratch: HTMLCanvasElement | null = null;
let composedCache: { key: string; canvas: HTMLCanvasElement } | null = null;

function ensureScratch(
	existing: HTMLCanvasElement | null,
	w: number,
	h: number,
): HTMLCanvasElement {
	const c = existing ?? document.createElement("canvas");
	if (c.width !== w) c.width = w;
	if (c.height !== h) c.height = h;
	return c;
}

/**
 * Renders the full authentic editorial newspaper layout with true optical Tilt-Shift
 * depth of field (sharp focal band around y=0 transitioning smoothly to optical defocus
 * toward top/bottom edges). Resolution-normalized so 1080p & 4K match preview 1:1.
 */
function getComposedEditorialBg(
	width: number,
	height: number,
	layout: CutLayout,
	fontSize: number,
	lineHeight: number,
	blur: number,
	zoom: number,
	leftFillerAnchor: number,
	rightFillerAnchor: number,
	fontSpec: string,
	cacheKey: string,
): HTMLCanvasElement {
	if (composedCache && composedCache.key === cacheKey) {
		return composedCache.canvas;
	}

	sharpScratch = ensureScratch(sharpScratch, width, height);
	const sctx = sharpScratch.getContext("2d");
	if (!sctx) return sharpScratch;

	const { palette } = layout;
	const minDim = Math.min(width, height);
	const bodySize = Math.max(9, Math.round(minDim * 0.024));
	const marginX = width * 0.08;
	const contentW = width - marginX * 2;
	const colCount = width >= height ? 3 : 2;

	// 1. Draw FULL SHARP newspaper page onto sharpScratch
	sctx.save();
	sctx.fillStyle = palette.bg;
	sctx.fillRect(0, 0, width, height);
	sctx.translate(width * 0.5, height * 0.5);

	// Dynamically clamp masthead inside visible peak-zoom top band so high zoom never clips it!
	const visibleHalfH = (height * 0.5) / Math.max(1.2, Math.min(zoom, 1.75));
	const mastRuleY = -Math.min(height * 0.33, visibleHalfH * 0.80);

	// Masthead & double editorial rule
	sctx.strokeStyle = palette.rule;
	sctx.lineWidth = Math.max(1, minDim * 0.0022);
	sctx.beginPath();
	sctx.moveTo(-contentW * 0.5, mastRuleY);
	sctx.lineTo(contentW * 0.5, mastRuleY);
	sctx.moveTo(-contentW * 0.5, mastRuleY + Math.max(3, minDim * 0.006));
	sctx.lineTo(contentW * 0.5, mastRuleY + Math.max(3, minDim * 0.006));
	sctx.stroke();

	sctx.fillStyle = palette.ink;
	sctx.globalAlpha = 0.82;
	sctx.textBaseline = "middle";
	sctx.textAlign = "center";
	sctx.font = `700 ${Math.round(Math.max(11, minDim * 0.03))}px ${layout.bodyFont}`;
	sctx.fillText(layout.masthead, 0, mastRuleY - Math.max(13, minDim * 0.028));

	sctx.fillStyle = palette.muted;
	sctx.globalAlpha = 0.72;
	sctx.font = `400 ${Math.round(Math.max(8, minDim * 0.017))}px monospace`;
	sctx.fillText(layout.dateline, 0, mastRuleY + Math.max(11, minDim * 0.022));
	sctx.globalAlpha = 1;

	const topContentStart = mastRuleY + Math.max(22, minDim * 0.044);
	const bottomEdge = height * 0.5 - minDim * 0.03;

	if (layout.variant === "headline") {
		// Clean reserved Headline + Byline focal band (ZERO text collision!)
		const bandTop = -lineHeight * 1.05;
		const bandBot = lineHeight * 1.48;

		// Dense columns strictly above & below the reserved band
		drawNewspaperColumns(
			sctx,
			layout.aboveLines,
			-contentW * 0.5,
			topContentStart,
			contentW,
			Math.max(0, bandTop - topContentStart - minDim * 0.02),
			colCount,
			bodySize,
			layout.bodyFont,
			palette.muted,
			palette.rule,
			layout.isCjk,
		);

		// Crisp hairline framing the headline deck
		sctx.strokeStyle = palette.ink;
		sctx.globalAlpha = 0.42;
		sctx.lineWidth = Math.max(1.2, minDim * 0.003);
		sctx.beginPath();
		sctx.moveTo(-contentW * 0.5, bandTop);
		sctx.lineTo(contentW * 0.5, bandTop);
		sctx.stroke();

		// Authentic editorial byline below the focal headline
		sctx.fillStyle = palette.muted;
		sctx.globalAlpha = 0.85;
		sctx.font = `italic 400 ${Math.max(9, Math.round(minDim * 0.024))}px ${layout.bodyFont}`;
		sctx.textAlign = "center";
		sctx.textBaseline = "middle";
		sctx.fillText(layout.byline, 0, lineHeight * 0.92);

		sctx.strokeStyle = palette.rule;
		sctx.globalAlpha = 0.75;
		sctx.lineWidth = Math.max(1, minDim * 0.002);
		sctx.beginPath();
		sctx.moveTo(-contentW * 0.5, bandBot - minDim * 0.014);
		sctx.lineTo(contentW * 0.5, bandBot - minDim * 0.014);
		sctx.stroke();
		sctx.globalAlpha = 1;

		drawNewspaperColumns(
			sctx,
			layout.belowLines,
			-contentW * 0.5,
			bandBot,
			contentW,
			Math.max(0, bottomEdge - bandBot),
			colCount,
			bodySize,
			layout.bodyFont,
			palette.muted,
			palette.rule,
			layout.isCjk,
		);
	} else if (layout.variant === "pullquote") {
		// Generous editorial pull-quote whitespace with short accent rules & giant subtle quote mark
		const bandTop = -lineHeight * 1.35;
		const bandBot = lineHeight * 1.35;

		drawNewspaperColumns(
			sctx,
			layout.aboveLines,
			-contentW * 0.5,
			topContentStart,
			contentW,
			Math.max(0, bandTop - topContentStart - minDim * 0.025),
			colCount,
			bodySize,
			layout.bodyFont,
			palette.muted,
			palette.rule,
			layout.isCjk,
		);

		// Short centered editorial pull-quote accent bars
		sctx.strokeStyle = palette.ink;
		sctx.globalAlpha = 0.5;
		sctx.lineWidth = Math.max(1.5, minDim * 0.0036);
		sctx.beginPath();
		sctx.moveTo(-contentW * 0.16, bandTop + minDim * 0.012);
		sctx.lineTo(contentW * 0.16, bandTop + minDim * 0.012);
		sctx.moveTo(-contentW * 0.16, bandBot - minDim * 0.012);
		sctx.lineTo(contentW * 0.16, bandBot - minDim * 0.012);
		sctx.stroke();

		// Subtle decorative serif quote glyph in upper-left of pull-quote band
		sctx.fillStyle = palette.rule;
		sctx.globalAlpha = 0.45;
		sctx.font = `700 ${Math.round(fontSize * 2.1)}px Georgia, serif`;
		sctx.textAlign = "left";
		sctx.textBaseline = "top";
		sctx.fillText("“", -contentW * 0.44, bandTop + minDim * 0.005);
		sctx.globalAlpha = 1;

		drawNewspaperColumns(
			sctx,
			layout.belowLines,
			-contentW * 0.5,
			bandBot + minDim * 0.015,
			contentW,
			Math.max(0, bottomEdge - (bandBot + minDim * 0.015)),
			colCount,
			bodySize,
			layout.bodyFont,
			palette.muted,
			palette.rule,
			layout.isCjk,
		);
	} else if (layout.variant === "broadsheet") {
		// Multi-column broadsheet with a ruled feature callout strip centered at y=0
		const bandTop = -lineHeight * 1.15;
		const bandBot = lineHeight * 1.15;

		drawNewspaperColumns(
			sctx,
			layout.aboveLines,
			-contentW * 0.5,
			topContentStart,
			contentW,
			Math.max(0, bandTop - topContentStart - minDim * 0.018),
			colCount,
			bodySize,
			layout.bodyFont,
			palette.muted,
			palette.rule,
			layout.isCjk,
		);

		// Subtle tonal callout strip with fine top/bottom rules
		sctx.fillStyle = palette.isDark
			? "rgba(255,255,255,0.035)"
			: "rgba(25,20,12,0.032)";
		sctx.fillRect(-contentW * 0.5, bandTop, contentW, bandBot - bandTop);

		sctx.strokeStyle = palette.rule;
		sctx.lineWidth = Math.max(1, minDim * 0.0022);
		sctx.beginPath();
		sctx.moveTo(-contentW * 0.5, bandTop);
		sctx.lineTo(contentW * 0.5, bandTop);
		sctx.moveTo(-contentW * 0.5, bandBot);
		sctx.lineTo(contentW * 0.5, bandBot);
		sctx.stroke();

		drawNewspaperColumns(
			sctx,
			layout.belowLines,
			-contentW * 0.5,
			bandBot + minDim * 0.018,
			contentW,
			Math.max(0, bottomEdge - (bandBot + minDim * 0.018)),
			colCount,
			bodySize,
			layout.bodyFont,
			palette.muted,
			palette.rule,
			layout.isCjk,
		);
	} else {
		// "article" — Seamless inline print paragraph with sharp adjacent lines in focal band
		const bandTop = -lineHeight * 0.78;
		const bandBot = lineHeight * 0.78;

		drawNewspaperColumns(
			sctx,
			layout.aboveLines,
			-contentW * 0.5,
			topContentStart,
			contentW,
			Math.max(0, bandTop - topContentStart - minDim * 0.01),
			1,
			Math.round(fontSize * 0.74),
			layout.bodyFont,
			palette.muted,
			palette.rule,
			layout.isCjk,
		);

		// Clean word-boundary outer context strictly outside user's phrase (never collides!)
		sctx.save();
		sctx.beginPath();
		sctx.rect(-contentW * 0.5, bandTop, contentW, bandBot - bandTop);
		sctx.clip();
		sctx.font = fontSpec;
		sctx.fillStyle = palette.muted;
		sctx.globalAlpha = 0.55;
		sctx.textBaseline = "middle";
		if (layout.prefixText && leftFillerAnchor < contentW * 0.46) {
			sctx.textAlign = "right";
			sctx.fillText(layout.prefixText, -leftFillerAnchor, fontSize * 0.03);
		}
		if (layout.suffixText && rightFillerAnchor < contentW * 0.46) {
			sctx.textAlign = "left";
			sctx.fillText(layout.suffixText, rightFillerAnchor, fontSize * 0.03);
		}
		sctx.restore();

		drawNewspaperColumns(
			sctx,
			layout.belowLines,
			-contentW * 0.5,
			bandBot + minDim * 0.01,
			contentW,
			Math.max(0, bottomEdge - (bandBot + minDim * 0.01)),
			1,
			Math.round(fontSize * 0.74),
			layout.bodyFont,
			palette.muted,
			palette.rule,
			layout.isCjk,
		);
	}

	sctx.restore();

	// 2. Output canvas: compose sharp focal band + resolution-normalized Tilt-Shift edge defocus!
	const outCanvas = ensureScratch(composedCache?.canvas ?? null, width, height);
	const octx = outCanvas.getContext("2d");
	if (!octx) return sharpScratch;

	octx.clearRect(0, 0, width, height);
	octx.drawImage(sharpScratch, 0, 0);

	if (blur > 0.05) {
		// Resolution-normalized offscreen short-side anchored to reference 450px viewport!
		// Guarantees 4K & 1080p exports have 100% identical optical blur radius as preview!
		const targetShort = Math.min(
			minDim,
			Math.max(68, Math.round(450 / (1 + blur * 1.55))),
		);
		const downScale = targetShort / minDim;
		const bw = Math.max(48, Math.round(width * downScale));
		const bh = Math.max(48, Math.round(height * downScale));

		blurScratch = ensureScratch(blurScratch, bw, bh);
		const bctx = blurScratch.getContext("2d");
		maskScratch = ensureScratch(maskScratch, width, height);
		const mctx = maskScratch.getContext("2d");

		if (bctx && mctx) {
			bctx.imageSmoothingEnabled = true;
			bctx.imageSmoothingQuality = "high";
			bctx.clearRect(0, 0, bw, bh);
			bctx.drawImage(sharpScratch, 0, 0, bw, bh);

			// Scale blurred version back up into maskScratch and apply smooth Tilt-Shift vertical mask
			mctx.save();
			mctx.globalCompositeOperation = "source-over";
			mctx.clearRect(0, 0, width, height);
			mctx.imageSmoothingEnabled = true;
			mctx.imageSmoothingQuality = "high";
			mctx.drawImage(blurScratch, 0, 0, width, height);

			// Keep center focal band sharp (alpha 0 on blur layer), smooth ramp to full blur at top/bottom
			const maskGrad = mctx.createLinearGradient(0, 0, 0, height);
			maskGrad.addColorStop(0.0, "rgba(0,0,0,1)");
			maskGrad.addColorStop(0.24, "rgba(0,0,0,0.92)");
			maskGrad.addColorStop(0.39, "rgba(0,0,0,0)");
			maskGrad.addColorStop(0.61, "rgba(0,0,0,0)");
			maskGrad.addColorStop(0.76, "rgba(0,0,0,0.92)");
			maskGrad.addColorStop(1.0, "rgba(0,0,0,1)");

			mctx.globalCompositeOperation = "destination-in";
			mctx.fillStyle = maskGrad;
			mctx.fillRect(0, 0, width, height);
			mctx.restore();

			octx.drawImage(maskScratch, 0, 0);
		}
	}

	composedCache = { key: cacheKey, canvas: outCanvas };
	return outCanvas;
}

/**
 * Draw an organic hand-drawn red pen loop around (0, 0) using perturbed cubic Beziers
 * with overlapping entry/exit tail — completely eliminates sterile geometric ellipse look!
 */
function drawHandDrawnCircle(
	ctx: CanvasRenderingContext2D,
	rx: number,
	ry: number,
	lineWidth: number,
	color: string,
	seed: number,
	useMultiply: boolean,
): void {
	const rand = mulberry32(seed ^ 0x9e3779b9);
	ctx.save();
	if (useMultiply) ctx.globalCompositeOperation = "multiply";
	ctx.strokeStyle = color;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";

	const drawPass = (wScale: number, alpha: number, startAngle: number, sweep: number) => {
		const steps = 22;
		const pts: { x: number; y: number }[] = [];
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			const ang = startAngle + t * sweep;
			const wobbleR = 1 + (rand() - 0.5) * 0.08;
			// Slight spiral overlap so start and end look naturally hand-looped
			const spiral = 1 + (t - 0.5) * 0.06;
			pts.push({
				x: Math.cos(ang) * rx * wobbleR * spiral,
				y: Math.sin(ang) * ry * wobbleR * spiral,
			});
		}
		ctx.globalAlpha = alpha;
		ctx.lineWidth = lineWidth * wScale;
		ctx.beginPath();
		ctx.moveTo(pts[0].x, pts[0].y);
		for (let i = 1; i < pts.length - 1; i++) {
			const mx = (pts[i].x + pts[i + 1].x) * 0.5;
			const my = (pts[i].y + pts[i + 1].y) * 0.5;
			ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
		}
		const last = pts[pts.length - 1];
		ctx.lineTo(last.x, last.y);
		ctx.stroke();
	};

	drawPass(1.0, 0.92, -0.35 + (rand() - 0.5) * 0.25, Math.PI * 2.18);
	drawPass(0.55, 0.48, 0.2 + (rand() - 0.5) * 0.25, Math.PI * 2.08);
	ctx.restore();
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

	const safeTime = Math.max(0, timeSec);
	const rawIdx = Math.floor((safeTime + 1e-6) * cfg.cutsPerSecond);
	const cutIdx = ((rawIdx % layouts.length) + layouts.length) % layouts.length;
	const layout = layouts[cutIdx];
	if (!layout) return;

	// Align Multi-Beat transitions cleanly to cut boundaries & eliminate IEEE-754 float drift!
	const beats = parseSequenceBeats(cfg);
	const totalActiveCuts = Math.max(1, Math.round(cfg.duration * cfg.cutsPerSecond));
	const cutProgressIdx = rawIdx % totalActiveCuts;
	const beatIdx =
		beats.length <= 1
			? 0
			: Math.min(
					beats.length - 1,
					Math.floor(((cutProgressIdx + 1e-6) * beats.length) / totalActiveCuts),
				);
	const beat = beats[beatIdx];
	const { before, anchor, after } = splitBeatParts(beat);

	const { palette } = layout;
	const minDim = Math.min(width, height);
	const cx = width * 0.5;
	const cy = height * 0.5;

	// Smooth monotonic push-in zoom across clip
	const progress = Math.min(1, safeTime / Math.max(0.5, cfg.duration));
	const eased = 1 - Math.pow(1 - progress, 2);
	const dynamicZoom = 1 + (cfg.zoom - 1) * (0.45 + 0.55 * eased);

	// 1. Base Background Fill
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

	// 2. Dynamic auto-fit fontSize using real ctx.measureText (reserves extra room for hand circle!)
	let fontSize = Math.round(
		minDim * (layout.variant === "headline" ? 0.072 : 0.066),
	);
	const buildFontSpec = (sz: number) =>
		`${layout.italic ? "italic " : ""}${layout.fontWeight} ${sz}px ${layout.font}`;

	ctx.font = buildFontSpec(fontSize);
	const anchorW0 = ctx.measureText(anchor).width;
	const beforeW0 = before ? ctx.measureText(before).width : 0;
	const afterW0 = after ? ctx.measureText(after).width : 0;
	const circleExtra = cfg.markerStyle === "circle" ? 0.24 : 0;
	const padX0 = fontSize * (layout.markerPadX + circleExtra + (layout.italic ? 0.1 : 0));

	const peakZoom = Math.max(1, cfg.zoom, dynamicZoom);
	const maxHalfAllowed = (width * 0.40) / peakZoom;
	const neededHalf = Math.max(
		anchorW0 * 0.5 + padX0 * 1.45,
		anchorW0 * 0.5 + padX0 + Math.max(beforeW0, afterW0),
	);
	if (neededHalf > maxHalfAllowed && neededHalf > 0) {
		fontSize = Math.max(
			Math.max(9, Math.round(minDim * 0.018)),
			Math.floor(fontSize * (maxHalfAllowed / neededHalf)),
		);
	}

	const fontSpec = buildFontSpec(fontSize);
	const lineHeight = Math.round(fontSize * 1.48);

	ctx.font = fontSpec;
	const exactAnchorW = ctx.measureText(anchor).width;
	const exactBeforeW = before ? ctx.measureText(before).width : 0;
	const exactAfterW = after ? ctx.measureText(after).width : 0;
	const padX = fontSize * (layout.markerPadX + (layout.italic ? 0.12 : 0));
	const padY = fontSize * layout.markerPadY;
	const spaceGap = layout.isCjk ? fontSize * 0.16 : ctx.measureText(" ").width;

	const boxW = exactAnchorW + padX * 2.1;
	const boxH = fontSize * 1.12 + padY * 1.35;

	// Extra clearance in circle mode so the oval pen stroke NEVER overlaps adjacent words
	const sideGap =
		cfg.markerStyle === "circle"
			? boxW * 0.59 + spaceGap * 0.3
			: exactAnchorW * 0.5 + padX * 1.05;

	const leftFillerAnchor = sideGap + exactBeforeW + spaceGap * 1.4;
	const rightFillerAnchor = sideGap + exactAfterW + spaceGap * 1.4;

	// 3. Transform around optical center
	ctx.translate(cx, cy);
	ctx.rotate((layout.tiltDeg * Math.PI) / 180);
	ctx.scale(dynamicZoom, dynamicZoom);

	// 4. Draw Tilt-Shift editorial newspaper page (only in paper mode)
	if (cfg.backgroundMode === "paper") {
		const cacheKey = `${layout.seqId}:${cutIdx}:${beatIdx}:${width}x${height}:${fontSize}:${cfg.blur.toFixed(1)}:${cfg.zoom.toFixed(2)}:${Math.round(leftFillerAnchor)}:${Math.round(rightFillerAnchor)}`;
		const bgCanvas = getComposedEditorialBg(
			width,
			height,
			layout,
			fontSize,
			lineHeight,
			cfg.blur,
			cfg.zoom,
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

	// 5. Draw user's surrounding phrase words in exact same optical ink plane
	ctx.font = fontSpec;
	ctx.textBaseline = "middle";
	const userInk = cfg.backgroundMode === "paper" ? palette.ink : "#141311";
	ctx.fillStyle = userInk;
	ctx.globalAlpha = 0.92;

	if (before) {
		ctx.textAlign = "right";
		ctx.fillText(before, -sideGap, fontSize * 0.03);
	}
	if (after) {
		ctx.textAlign = "left";
		ctx.fillText(after, sideGap, fontSize * 0.03);
	}
	ctx.globalAlpha = 1;

	// 6. Draw focal marker (proportional offsets so 4K matches preview 100%)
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
	const rCorner = Math.max(2, fontSize * 0.075);

	if (cfg.markerStyle === "highlighter" || cfg.markerStyle === "redacted") {
		if (useMultiply) ctx.globalCompositeOperation = "multiply";
		ctx.fillStyle = boxColor;

		if (cfg.markerStyle === "highlighter") {
			// Slightly organic tapered analog marker swipe (less rigid than a UI pill!)
			const slant = fontSize * 0.055;
			ctx.beginPath();
			ctx.moveTo(rx + slant, ry);
			ctx.lineTo(rx + boxW, ry - fontSize * 0.018);
			ctx.lineTo(rx + boxW - slant, ry + boxH);
			ctx.lineTo(rx, ry + boxH + fontSize * 0.015);
			ctx.closePath();
			ctx.fill();

			// Subtle second wet-ink edge pass
			const offX = fontSize * 0.04;
			const offY = fontSize * 0.025;
			ctx.globalAlpha = 0.24;
			ctx.beginPath();
			ctx.roundRect(rx + offX, ry + offY, boxW - offX * 1.4, boxH - offY * 1.2, rCorner);
			ctx.fill();
		} else {
			// Crisp solid editorial censor bar
			ctx.beginPath();
			ctx.roundRect(rx, ry, boxW, boxH, Math.max(1.5, fontSize * 0.04));
			ctx.fill();
		}

		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = "source-over";
	} else if (cfg.markerStyle === "underline") {
		const barH = Math.max(3, fontSize * 0.145);
		const barR = Math.max(1.5, barH * 0.38);
		ctx.fillStyle = boxColor;
		ctx.beginPath();
		ctx.roundRect(rx + padX * 0.3, boxH * 0.32, boxW - padX * 0.6, barH, barR);
		ctx.fill();
		ctx.globalAlpha = 0.68;
		ctx.beginPath();
		ctx.roundRect(
			rx + padX * 0.5,
			boxH * 0.32 + barH * 1.38,
			boxW - padX,
			barH * 0.54,
			barR * 0.7,
		);
		ctx.fill();
	} else if (cfg.markerStyle === "circle") {
		const strokeColor =
			!effectivePalette.isDark && boxColor.toLowerCase() === "#ffe548"
				? "#DC2626"
				: boxColor;
		drawHandDrawnCircle(
			ctx,
			boxW * 0.55,
			boxH * 0.64,
			Math.max(2.5, fontSize * 0.082),
			strokeColor,
			layout.grainSeed,
			cfg.backgroundMode !== "greenscreen" && !effectivePalette.isDark,
		);
	}
	ctx.restore();

	// 7. Focal anchor word
	ctx.font = fontSpec;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const finalAnchorColor =
		cfg.markerStyle === "circle" || cfg.markerStyle === "underline"
			? userInk
			: textColor;
	ctx.fillStyle = finalAnchorColor;
	ctx.fillText(anchor, 0, fontSize * 0.03);

	ctx.restore();

	// 8. Resolution-normalized Paper Fiber Grain & Varied Studio Lighting OVER entire frame
	// (Draws over text & marker too so ink physically lives INSIDE the paper fibers!)
	if (cfg.backgroundMode === "paper") {
		const grain = getGrainCanvas();
		const grainScale = Math.max(1, minDim / 450);
		ctx.save();
		ctx.globalAlpha = palette.grainAlpha;
		const pat = ctx.createPattern(grain, "repeat");
		if (pat) {
			const ox = (layout.grainSeed % 256) - 128;
			const oy = ((layout.grainSeed * 7) % 256) - 128;
			ctx.scale(grainScale, grainScale);
			ctx.translate(ox, oy);
			ctx.fillStyle = pat;
			ctx.fillRect(
				-ox,
				-oy,
				width / grainScale + 256,
				height / grainScale + 256,
			);
		}
		ctx.restore();

		// Soft optical vignette
		const grad = ctx.createRadialGradient(
			cx,
			cy,
			minDim * 0.28,
			cx,
			cy,
			Math.max(width, height) * 0.72,
		);
		grad.addColorStop(0, "rgba(0,0,0,0)");
		grad.addColorStop(
			1,
			palette.isDark ? "rgba(0,0,0,0.48)" : "rgba(25,20,12,0.20)",
		);
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, width, height);

		// Varied physical paper lighting/fold per cut (no repetitive diagonal stripe!)
		if (layout.creaseMode === 0) {
			// Gentle vertical book spine gutter shadow
			const g = ctx.createLinearGradient(0, 0, width, 0);
			g.addColorStop(0, "rgba(25,18,10,0.06)");
			g.addColorStop(0.14, "rgba(0,0,0,0)");
			g.addColorStop(0.86, "rgba(0,0,0,0)");
			g.addColorStop(1, "rgba(25,18,10,0.06)");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, width, height);
		} else if (layout.creaseMode === 1) {
			// Soft top studio lamp falloff
			const g = ctx.createLinearGradient(0, 0, 0, height);
			g.addColorStop(0, palette.isDark ? "rgba(255,255,255,0.03)" : "rgba(255,252,240,0.09)");
			g.addColorStop(0.5, "rgba(0,0,0,0)");
			g.addColorStop(1, "rgba(20,15,8,0.06)");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, width, height);
		}
	}

	// 9. Intuitive TikTok / Reels Safe Zone guide (PREVIEW ONLY — never baked into export!)
	if (!isExport && cfg.showSafeZone && cfg.aspect === "9:16") {
		ctx.save();
		const topH = height * 0.13;
		const botH = height * 0.24;
		const rightW = width * 0.17;

		// Soft translucent danger zones
		ctx.fillStyle = "rgba(15, 15, 15, 0.22)";
		ctx.fillRect(0, 0, width, topH);
		ctx.fillRect(0, height - botH, width, botH);
		ctx.fillRect(width - rightW, topH, rightW, height - topH - botH);

		// Subtle mockup right-rail action circles so creators immediately recognize TikTok/Reels UI
		ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
		const iconX = width - rightW * 0.5;
		const iconR = Math.max(7, width * 0.032);
		for (let i = 0; i < 4; i++) {
			ctx.beginPath();
			ctx.arc(iconX, height - botH - iconR * (2.6 + i * 3.1), iconR, 0, Math.PI * 2);
			ctx.fill();
		}

		// Subtle bottom caption lines mockup
		ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
		ctx.fillRect(width * 0.05, height - botH + 16, width * 0.42, 7);
		ctx.fillRect(width * 0.05, height - botH + 30, width * 0.64, 7);

		// Dashed safe area outline
		ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
		ctx.lineWidth = 1.5;
		ctx.setLineDash([6, 4]);
		ctx.strokeRect(10, topH, width - rightW - 10, height - topH - botH);

		ctx.setLineDash([]);
		ctx.fillStyle = "rgba(239, 68, 68, 0.92)";
		ctx.font = `700 ${Math.max(10, Math.round(minDim * 0.024))}px monospace`;
		ctx.textAlign = "left";
		ctx.fillText("TIKTOK / REELS SAFE AREA", 16, topH + 18);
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

async function waitForQueueDrain(
	encoder: VideoEncoder,
	limit = 8,
	signal?: AbortSignal,
): Promise<void> {
	while (encoder.encodeQueueSize >= limit) {
		if (signal?.aborted) {
			throw new DOMException("Export cancelled", "AbortError");
		}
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
			setTimeout(done, 120);
		});
	}
}

export async function exportVideo(
	rawCfg: MatchCutConfig,
	rawLayouts: CutLayout[],
	onProgress: (pct: number, label: string) => void,
	signal?: AbortSignal,
): Promise<{ blob: Blob; ext: "mp4" | "webm" }> {
	const cfg: MatchCutConfig = { ...rawCfg };
	const layouts: CutLayout[] = [...rawLayouts];

	const { width, height } = getDimensions(cfg.aspect, cfg.resolution);
	const totalFrames = Math.round(cfg.duration * cfg.fps);

	const checkAborted = () => {
		if (signal?.aborted) throw new DOMException("Export cancelled", "AbortError");
	};

	const bitrate = width * height >= 3840 * 2160 ? 18_000_000 : 8_000_000;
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

				await waitForQueueDrain(videoEncoder, 8, signal);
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
			onProgress(10, "Hardware H.264 unavailable for this size — using browser fallback...");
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

	// Automatic graceful MediaRecorder fallback (properly resource-guarded!)
	checkAborted();
	onProgress(5, `Preparing browser recording (${width}×${height})...`);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("2D canvas unavailable");

	const videoStream = canvas.captureStream(cfg.fps);
	const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
	let recAudioCtx: AudioContext | null = null;
	let audioBufSource: AudioBufferSourceNode | null = null;
	let hasAudioTrack = false;
	let recorder: MediaRecorder | null = null;

	try {
		if (cfg.sound !== "none" && typeof AudioContext !== "undefined") {
			try {
				try {
					recAudioCtx = new AudioContext({ sampleRate: 48000 });
				} catch {
					recAudioCtx = new AudioContext();
				}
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
				audioBufSource = recAudioCtx.createBufferSource();
				audioBufSource.buffer = buf;
				audioBufSource.connect(dest);
				const aTracks = dest.stream.getAudioTracks();
				if (aTracks.length > 0) {
					tracks.push(...aTracks);
					hasAudioTrack = true;
				}
			} catch {
				hasAudioTrack = false;
			}
		}

		const mimeCandidates = hasAudioTrack
			? [
					"video/webm;codecs=vp9,opus",
					"video/webm;codecs=vp8,opus",
					"video/webm",
					"video/mp4",
				]
			: [
					"video/webm;codecs=vp9",
					"video/webm;codecs=vp8",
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

		const combined = new MediaStream(tracks);
		const chunks: Blob[] = [];
		recorder = new MediaRecorder(combined, {
			mimeType,
			videoBitsPerSecond: 8_000_000,
		});
		recorder.ondataavailable = (ev) => {
			if (ev.data.size > 0) chunks.push(ev.data);
		};

		const finished = new Promise<Blob>((resolve, reject) => {
			if (!recorder) return reject(new Error("Recorder missing"));
			recorder.onstop = () =>
				resolve(
					new Blob(chunks, {
						type: isMp4Fallback ? "video/mp4" : "video/webm",
					}),
				);
			recorder.onerror = (ev) =>
				reject(
					new Error(
						`Recorder error: ${String((ev as unknown as { error?: Error }).error?.message || "unknown")}`,
					),
				);
		});

		recorder.start();
		if (audioBufSource && recAudioCtx) {
			audioBufSource.start(recAudioCtx.currentTime + 0.02);
		}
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
		if (recorder && recorder.state !== "inactive") {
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
