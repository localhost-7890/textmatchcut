import { ArrayBufferTarget, Muxer } from "mp4-muxer";
import {
	getCorpusSentences,
	NEWSPAPER_MASTHEADS,
	type LangCode,
} from "./corpus.ts";
import { renderSyncedTrack, type SoundType } from "./sfx.ts";

export type AspectRatio = "9:16" | "1:1" | "16:9";
export type Resolution = "720p" | "1080p" | "2K" | "4K";
export type ExportFormat = "mp4" | "webm-vp9" | "webm-vp8";
export type PaperTheme = "mixed" | "newsprint" | "vintage" | "book" | "dark";

export interface MatchCutConfig {
	phrase: string;
	highlightWord: string;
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
	paperTheme: PaperTheme;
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
		{ bg: "#171614", ink: "#F5F2EB", muted: "#9E978B", rule: "#3A3630", grainAlpha: 0.06, isDark: true },
		{ bg: "#1F1D1A", ink: "#F7F4EE", muted: "#A69F92", rule: "#433E37", grainAlpha: 0.065, isDark: true },
	],
};

const ALL_MIXED_PALETTES: PaperPalette[] = [
	...PALETTES.newsprint,
	...PALETTES.vintage,
	...PALETTES.book,
	PALETTES.dark[0],
];

const FONTS = [
	'Georgia, "Times New Roman", serif',
	'"Times New Roman", Georgia, serif',
	'Palatino, "Palatino Linotype", Georgia, serif',
	'"Courier New", Courier, monospace',
	'-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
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
	markerSkew: number;
	markerPadX: number;
	markerPadY: number;
	grainSeed: number;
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
	} else if (aspect === "16:9") {
		w = Math.round((base * 16) / 9);
		h = base;
	}
	// Ensure even dimensions for H.264 encoders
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

export function buildCutSequence(cfg: MatchCutConfig): CutLayout[] {
	const sentences = getCorpusSentences(
		cfg.language,
		cfg.phrase,
		cfg.customBackground,
	);
	const totalCuts = Math.max(
		6,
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

	const months = [
		"JANUARY",
		"FEBRUARY",
		"MARCH",
		"APRIL",
		"MAY",
		"JUNE",
		"JULY",
		"AUGUST",
		"SEPTEMBER",
		"OCTOBER",
		"NOVEMBER",
		"DECEMBER",
	];

	for (let i = 0; i < totalCuts; i++) {
		let palIdx = Math.floor(rand() * palettePool.length);
		if (palettePool.length > 1 && palIdx === prevPalIdx) {
			palIdx = (palIdx + 1) % palettePool.length;
		}
		prevPalIdx = palIdx;

		let fontIdx = Math.floor(rand() * FONTS.length);
		if (fontIdx === prevFontIdx) {
			fontIdx = (fontIdx + 1) % FONTS.length;
		}
		prevFontIdx = fontIdx;

		const pickSentence = () =>
			sentences[Math.floor(rand() * sentences.length)];

		const sAnchor = pickSentence();
		const splitAt = Math.floor(sAnchor.length * (0.25 + rand() * 0.45));
		// Find nearest word boundary for Latin scripts
		const spaceIdx = sAnchor.indexOf(" ", splitAt);
		const cutPos = spaceIdx > 4 && spaceIdx < sAnchor.length - 4 ? spaceIdx : splitAt;
		const prefixText = sAnchor.slice(0, cutPos).trim();
		const suffixText = sAnchor.slice(cutPos).trim();

		const aboveLines: string[] = [];
		const belowLines: string[] = [];
		for (let l = 0; l < 6; l++) {
			aboveLines.push(pickSentence());
			belowLines.push(pickSentence());
		}

		const year = 1974 + Math.floor(rand() * 52);
		const day = 1 + Math.floor(rand() * 28);
		const vol = 12 + Math.floor(rand() * 140);
		const pageNo = 1 + Math.floor(rand() * 18);

		layouts.push({
			palette: palettePool[palIdx],
			font: FONTS[fontIdx],
			fontWeight: rand() > 0.45 ? 700 : 400,
			italic: rand() > 0.78,
			tiltDeg: (rand() - 0.5) * 3.2,
			scaleJitter: 0.96 + rand() * 0.1,
			masthead:
				NEWSPAPER_MASTHEADS[
					Math.floor(rand() * NEWSPAPER_MASTHEADS.length)
				],
			dateline: `VOL. ${vol} · ${months[Math.floor(rand() * 12)]} ${day}, ${year} · PAGE A${pageNo}`,
			prefixText,
			suffixText,
			aboveLines,
			belowLines,
			showColumnRule: rand() > 0.35,
			markerSkew: (rand() - 0.5) * 0.04,
			markerPadX: 0.14 + rand() * 0.1,
			markerPadY: 0.12 + rand() * 0.08,
			grainSeed: Math.floor(rand() * 100000),
		});
	}

	return layouts;
}

// Cached procedural grain pattern canvas for super-fast rendering
let grainCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement {
	if (grainCanvas) return grainCanvas;
	const c = document.createElement("canvas");
	c.width = 160;
	c.height = 160;
	const g = c.getContext("2d");
	if (g) {
		const img = g.createImageData(160, 160);
		const rand = mulberry32(20261129);
		for (let i = 0; i < img.data.length; i += 4) {
			const v = rand() > 0.5 ? 255 : 0;
			img.data[i] = v;
			img.data[i + 1] = v;
			img.data[i + 2] = v;
			img.data[i + 3] = Math.floor(rand() * 38);
		}
		g.putImageData(img, 0, 0);
	}
	grainCanvas = c;
	return c;
}

function getHighlightTextColor(highlightColor: string): string {
	if (highlightColor.toLowerCase() === "#141311") return "#FAF8F4";
	return "#141311";
}

function splitPhraseParts(
	phrase: string,
	highlightWord: string,
): { before: string; anchor: string; after: string } {
	const p = phrase.trim() || "text match cut";
	const hw = highlightWord.trim();
	if (!hw) return { before: "", anchor: p, after: "" };

	const lowerP = p.toLowerCase();
	const lowerH = hw.toLowerCase();
	const idx = lowerP.indexOf(lowerH);
	if (idx === -1) return { before: "", anchor: p, after: "" };

	return {
		before: p.slice(0, idx),
		anchor: p.slice(idx, idx + hw.length),
		after: p.slice(idx + hw.length),
	};
}

export function renderFrame(
	ctx: CanvasRenderingContext2D,
	width: number,
	height: number,
	cfg: MatchCutConfig,
	layouts: CutLayout[],
	timeSec: number,
): void {
	const cutIdx = Math.floor(timeSec * cfg.cutsPerSecond) % layouts.length;
	const layout = layouts[cutIdx];
	const { palette } = layout;

	const minDim = Math.min(width, height);
	const cx = width * 0.5;
	const cy = height * 0.5;

	// Subtle continuous zoom across the clip
	const progress = Math.min(1, timeSec / Math.max(0.5, cfg.duration));
	const dynamicZoom =
		1 + (cfg.zoom - 1) * (0.65 + 0.35 * progress) * layout.scaleJitter;

	// 1. Paper base
	ctx.save();
	ctx.fillStyle = palette.bg;
	ctx.fillRect(0, 0, width, height);

	// 2. Transform around optical center (slight authentic tilt + zoom)
	ctx.translate(cx, cy);
	ctx.rotate((layout.tiltDeg * Math.PI) / 180);
	ctx.scale(dynamicZoom, dynamicZoom);

	// Compute base font size so anchor fits cleanly with generous breathing room
	const { before, anchor, after } = splitPhraseParts(
		cfg.phrase,
		cfg.highlightWord,
	);
	let fontSize = Math.round(minDim * 0.064);
	if (anchor.length > 14) fontSize = Math.round(minDim * 0.052);
	if (anchor.length > 22) fontSize = Math.round(minDim * 0.044);
	const lineHeight = Math.round(fontSize * 1.48);

	const fontSpec = `${layout.italic ? "italic " : ""}${layout.fontWeight} ${fontSize}px ${layout.font}`;
	const bodyFontSpec = `400 ${Math.round(fontSize * 0.88)}px ${layout.font}`;

	ctx.textBaseline = "middle";

	// 3. Draw background editorial rows (above & below the focal center line)
	const blurPx = cfg.blur > 0.05 ? Math.max(0.6, cfg.blur * (minDim / 520)) : 0;
	ctx.save();
	if (blurPx > 0 && "filter" in ctx) {
		ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
	}

	// Subtle newspaper column divider & masthead rule
	ctx.strokeStyle = palette.rule;
	ctx.lineWidth = Math.max(1, minDim * 0.0018);

	const mastY = -lineHeight * 5.2;
	ctx.beginPath();
	ctx.moveTo(-width * 0.44, mastY);
	ctx.lineTo(width * 0.44, mastY);
	ctx.stroke();

	ctx.fillStyle = palette.muted;
	ctx.globalAlpha = 0.65;
	ctx.font = `700 ${Math.round(fontSize * 0.46)}px ${layout.font}`;
	ctx.textAlign = "center";
	ctx.fillText(layout.masthead, 0, mastY - fontSize * 0.55);
	ctx.font = `400 ${Math.round(fontSize * 0.34)}px monospace`;
	ctx.fillText(layout.dateline, 0, mastY + fontSize * 0.42);

	if (layout.showColumnRule) {
		ctx.globalAlpha = 0.35;
		ctx.beginPath();
		ctx.moveTo(-width * 0.38, -height * 0.45);
		ctx.lineTo(-width * 0.38, height * 0.45);
		ctx.moveTo(width * 0.38, -height * 0.45);
		ctx.lineTo(width * 0.38, height * 0.45);
		ctx.stroke();
	}

	// Render dense editorial print lines above and below center
	ctx.font = bodyFontSpec;
	ctx.fillStyle = palette.muted;
	ctx.textAlign = "center";

	for (let r = 1; r <= 5; r++) {
		const fade = Math.max(0.18, 0.66 - r * 0.085);
		ctx.globalAlpha = fade;
		const lineAbove =
			layout.aboveLines[(r - 1) % layout.aboveLines.length];
		const lineBelow =
			layout.belowLines[(r - 1) % layout.belowLines.length];
		ctx.fillText(lineAbove, ((r % 2 === 0 ? 1 : -1) * minDim) * 0.03, -r * lineHeight);
		ctx.fillText(lineBelow, ((r % 2 === 0 ? -1 : 1) * minDim) * 0.03, r * lineHeight);
	}

	// Draw surrounding text on the SAME focal line (left & right of the highlighted anchor)
	ctx.font = fontSpec;
	const anchorWidth = ctx.measureText(anchor).width;
	const padX = fontSize * layout.markerPadX;
	const padY = fontSize * layout.markerPadY;

	ctx.globalAlpha = 0.72;
	ctx.fillStyle = palette.ink;
	const leftText = `${layout.prefixText} ${before}`.trimEnd();
	const rightText = `${after} ${layout.suffixText}`.trimStart();

	ctx.textAlign = "right";
	ctx.fillText(leftText, -anchorWidth * 0.5 - padX * 1.15, 0);
	ctx.textAlign = "left";
	ctx.fillText(rightText, anchorWidth * 0.5 + padX * 1.15, 0);

	ctx.restore();

	// 4. Crisp focal anchor + organic highlighter marker stroke (ZERO blur, dead-center!)
	ctx.font = fontSpec;
	const exactAnchorW = ctx.measureText(anchor).width;
	const boxW = exactAnchorW + padX * 2.1;
	const boxH = fontSize * 1.12 + padY * 1.4;

	ctx.save();
	ctx.rotate(layout.markerSkew);
	ctx.fillStyle = cfg.highlightColor;
	// Hand-drawn slightly rounded highlighter stroke
	const rx = -boxW * 0.5;
	const ry = -boxH * 0.5;
	const rCorner = Math.max(3, fontSize * 0.09);
	ctx.beginPath();
	ctx.roundRect(rx, ry, boxW, boxH, rCorner);
	ctx.fill();

	// Second subtle overlapping stroke for authentic marker texture
	ctx.globalAlpha = 0.35;
	ctx.beginPath();
	ctx.roundRect(rx + 2, ry + 1.5, boxW - 3, boxH - 2, rCorner);
	ctx.fill();
	ctx.restore();

	// Sharp anchor text locked optically at (0, 0)
	ctx.fillStyle = getHighlightTextColor(cfg.highlightColor);
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(anchor, 0, fontSize * 0.03);

	ctx.restore();

	// 5. Subtle analog paper grain overlay (shifted per cut for real film/paper feel)
	const grain = getGrainCanvas();
	ctx.save();
	ctx.globalAlpha = palette.grainAlpha;
	const pat = ctx.createPattern(grain, "repeat");
	if (pat) {
		const ox = (layout.grainSeed % 160) - 80;
		const oy = ((layout.grainSeed * 7) % 160) - 80;
		ctx.translate(ox, oy);
		ctx.fillStyle = pat;
		ctx.fillRect(-ox, -oy, width + 160, height + 160);
	}
	ctx.restore();

	// 6. Soft editorial vignette
	const grad = ctx.createRadialGradient(
		cx,
		cy,
		minDim * 0.28,
		cx,
		cy,
		Math.max(width, height) * 0.72,
	);
	grad.addColorStop(0, "rgba(0,0,0,0)");
	grad.addColorStop(1, palette.isDark ? "rgba(0,0,0,0.48)" : "rgba(25,20,12,0.22)");
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, width, height);
}

async function pickH264Codec(
	width: number,
	height: number,
	fps: number,
	bitrate: number,
): Promise<string | null> {
	if (typeof VideoEncoder === "undefined") return null;
	const candidates = [
		"avc1.640033", // High L5.1 (up to 4K60)
		"avc1.64002a", // High L4.2 (1080p60)
		"avc1.4d002a", // Main L4.2
		"avc1.42001f", // Baseline L3.1
	];
	for (const codec of candidates) {
		try {
			const res = await VideoEncoder.isConfigSupported({
				codec,
				width,
				height,
				bitrate,
				framerate: fps,
			});
			if (res.supported) return codec;
		} catch {
			// try next
		}
	}
	return null;
}

export async function exportVideo(
	cfg: MatchCutConfig,
	layouts: CutLayout[],
	onProgress: (pct: number, label: string) => void,
): Promise<{ blob: Blob; ext: "mp4" | "webm" }> {
	const { width, height } = getDimensions(cfg.aspect, cfg.resolution);
	const totalFrames = Math.round(cfg.duration * cfg.fps);

	if (cfg.format === "mp4") {
		const bitrate =
			width * height >= 3840 * 2160
				? 18_000_000
				: width * height >= 2000 * 1400
					? 12_000_000
					: 7_500_000;
		const codec = await pickH264Codec(width, height, cfg.fps, bitrate);

		if (codec && typeof VideoFrame !== "undefined") {
			onProgress(2, `Initializing ${width}×${height} MP4 encoder...`);
			const canvas = document.createElement("canvas");
			canvas.width = width;
			canvas.height = height;
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("2D canvas unavailable");

			// Check AAC audio support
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
			const videoEncoder = new VideoEncoder({
				output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
				error: (e) => {
					encoderError = e;
				},
			});
			videoEncoder.configure({
				codec,
				width,
				height,
				bitrate,
				framerate: cfg.fps,
			});

			let audioEncoder: AudioEncoder | null = null;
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

			const frameDurationUs = Math.round(1_000_000 / cfg.fps);

			for (let f = 0; f < totalFrames; f++) {
				if (encoderError) throw encoderError;
				const timeSec = f / cfg.fps;
				renderFrame(ctx, width, height, cfg, layouts, timeSec);

				const frame = new VideoFrame(canvas, {
					timestamp: f * frameDurationUs,
					duration: frameDurationUs,
				});
				videoEncoder.encode(frame, { keyFrame: f % cfg.fps === 0 });
				frame.close();

				// Yield periodically so UI progress stays smooth
				if (f % 4 === 0 || f === totalFrames - 1) {
					const pct = Math.round(((f + 1) / totalFrames) * 88) + 4;
					onProgress(pct, `Rendering frame ${f + 1} / ${totalFrames} (${cfg.resolution})...`);
					await new Promise((r) => setTimeout(r, 0));
				}
			}

			if (useAudio && audioEncoder) {
				onProgress(93, "Encoding synced cut sound effects...");
				const pcm = renderSyncedTrack(
					cfg.sound,
					cfg.duration,
					cfg.cutsPerSecond,
					sampleRate,
				);
				const chunkFrames = 4800; // 100ms chunks
				for (let offset = 0; offset < pcm.length; offset += chunkFrames) {
					const slice = new Float32Array(
						pcm.subarray(
							offset,
							Math.min(pcm.length, offset + chunkFrames),
						),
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
			}

			onProgress(97, "Finalizing MP4 container...");
			await videoEncoder.flush();
			muxer.finalize();

			return {
				blob: new Blob([target.buffer], { type: "video/mp4" }),
				ext: "mp4",
			};
		}
	}

	// WebM fallback (VP9 or VP8 via MediaRecorder)
	onProgress(5, `Preparing WebM recording (${width}×${height})...`);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("2D canvas unavailable");

	const mimeCandidates =
		cfg.format === "webm-vp8"
			? ["video/webm;codecs=vp8", "video/webm"]
			: ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
	const mimeType =
		mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ??
		"video/webm";

	const stream = canvas.captureStream(cfg.fps);
	const chunks: Blob[] = [];
	const recorder = new MediaRecorder(stream, {
		mimeType,
		videoBitsPerSecond: 8_000_000,
	});
	recorder.ondataavailable = (ev) => {
		if (ev.data.size > 0) chunks.push(ev.data);
	};

	const stopped = new Promise<Blob>((resolve) => {
		recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
	});

	recorder.start();
	const frameMs = 1000 / cfg.fps;
	const started = performance.now();

	for (let f = 0; f < totalFrames; f++) {
		renderFrame(ctx, width, height, cfg, layouts, f / cfg.fps);
		const pct = Math.round(((f + 1) / totalFrames) * 90) + 5;
		if (f % 3 === 0 || f === totalFrames - 1) {
			onProgress(pct, `Recording WebM frame ${f + 1} / ${totalFrames}...`);
		}
		const targetTime = started + (f + 1) * frameMs;
		const wait = targetTime - performance.now();
		if (wait > 0) {
			await new Promise((r) => setTimeout(r, wait));
		}
	}

	recorder.stop();
	const blob = await stopped;
	onProgress(100, "WebM ready");
	return { blob, ext: "webm" };
}
