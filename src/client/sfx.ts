export type SoundType =
	| "paper"
	| "shutter"
	| "film"
	| "typewriter"
	| "flash"
	| "none";

export const SOUND_LABELS: Record<SoundType, string> = {
	paper: "Paper shuffle",
	shutter: "Camera shutter",
	film: "Film advance",
	typewriter: "Typewriter key",
	flash: "Flash pop",
	none: "No sound",
};

function seededRandom(seed: number): () => number {
	let s = seed >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 4294967296;
	};
}

/** Synthesize a single cut sound burst with sample-rate-normalized filters */
export function synthesizeBurst(
	type: SoundType,
	sampleRate: number,
	seed: number,
): Float32Array {
	if (type === "none") return new Float32Array(0);
	const rand = seededRandom(seed);
	let dur = 0.085;
	if (type === "paper") dur = 0.1;
	if (type === "shutter") dur = 0.085;
	if (type === "film") dur = 0.055;
	if (type === "typewriter") dur = 0.07;
	if (type === "flash") dur = 0.06;

	const len = Math.floor(sampleRate * dur);
	const out = new Float32Array(len);

	// Sample-rate-normalized 1-pole LP (~3.2kHz) & HP (~900Hz) coefficients
	const dt = 1 / sampleRate;
	const rcLp = 1 / (2 * Math.PI * 3200);
	const alphaLp = dt / (rcLp + dt);
	const rcHp = 1 / (2 * Math.PI * 900);
	const alphaHp = rcHp / (rcHp + dt);

	let lp = 0;
	let hpPrevIn = 0;
	let hpPrevOut = 0;
	const filmFreq = 760 + rand() * 55;

	for (let i = 0; i < len; i++) {
		const t = i / sampleRate;
		const white = rand() * 2 - 1;

		if (type === "paper") {
			const env =
				Math.sin(Math.min(1, t / 0.01) * Math.PI * 0.5) * Math.exp(-t * 32);
			lp = lp + alphaLp * (white - lp);
			const hp = alphaHp * (hpPrevOut + lp - hpPrevIn);
			hpPrevIn = lp;
			hpPrevOut = hp;
			out[i] = hp * env * 0.72;
		} else if (type === "shutter") {
			const click1 =
				Math.exp(-t * 145) *
				(white * 0.58 + Math.sin(t * 2 * Math.PI * 1900) * 0.38);
			const t2 = t - 0.03;
			const click2 =
				t2 > 0
					? Math.exp(-t2 * 165) *
						(white * 0.48 + Math.sin(t2 * 2 * Math.PI * 1450) * 0.34)
					: 0;
			out[i] = (click1 + click2 * 0.75) * 0.62;
		} else if (type === "film") {
			const env = Math.exp(-t * 98);
			const tone = Math.sin(t * 2 * Math.PI * filmFreq) * 0.44;
			out[i] = (tone + white * 0.34) * env * 0.54;
		} else if (type === "typewriter") {
			const strike =
				Math.exp(-t * 125) * Math.sin(t * 2 * Math.PI * 3200) * 0.42;
			const thud =
				Math.exp(-t * 68) * Math.sin(t * 2 * Math.PI * 240) * 0.48;
			const click = Math.exp(-t * 185) * white * 0.52;
			out[i] = (strike + thud + click) * 0.62;
		} else if (type === "flash") {
			const freq = 520 * Math.exp(-t * 45) + 95;
			const env = Math.exp(-t * 58);
			out[i] =
				(Math.sin(t * 2 * Math.PI * freq) * 0.62 + white * 0.14) * env * 0.58;
		}
	}
	return out;
}

let sharedAudioCtx: AudioContext | null = null;
const bufferCache = new Map<string, AudioBuffer[]>();

export function getAudioCtx(): AudioContext | null {
	const Ctx =
		window.AudioContext ||
		(window as unknown as { webkitAudioContext?: typeof AudioContext })
			.webkitAudioContext;
	if (!Ctx) return null;
	if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
	return sharedAudioCtx;
}

export async function unlockAudio(): Promise<AudioContext | null> {
	const ctx = getAudioCtx();
	if (!ctx) return null;
	if (ctx.state === "suspended") {
		try {
			await ctx.resume();
		} catch {
			return null;
		}
	}
	return ctx;
}

function getCachedVariant(
	ctx: AudioContext,
	type: SoundType,
	variantIdx: number,
): AudioBuffer | null {
	if (type === "none") return null;
	const key = `${type}:${ctx.sampleRate}`;
	let variants = bufferCache.get(key);
	if (!variants) {
		variants = [];
		for (let v = 0; v < 5; v++) {
			const samples = synthesizeBurst(type, ctx.sampleRate, 7001 + v * 173);
			const buf = ctx.createBuffer(1, Math.max(1, samples.length), ctx.sampleRate);
			buf.getChannelData(0).set(samples);
			variants.push(buf);
		}
		bufferCache.set(key, variants);
	}
	return variants[((variantIdx % variants.length) + variants.length) % variants.length];
}

export async function playSfxPreview(type: SoundType): Promise<void> {
	if (type === "none") return;
	const ctx = await unlockAudio();
	if (!ctx || ctx.state !== "running") return;
	for (let k = 0; k < 3; k++) {
		const buf = getCachedVariant(ctx, type, k);
		if (!buf) continue;
		const src = ctx.createBufferSource();
		const gain = ctx.createGain();
		gain.gain.value = 0.65;
		src.buffer = buf;
		src.connect(gain);
		gain.connect(ctx.destination);
		src.onended = () => {
			src.disconnect();
			gain.disconnect();
		};
		src.start(ctx.currentTime + k * 0.095);
	}
}

export function playSingleCutSfx(type: SoundType, cutIndex: number): void {
	if (type === "none") return;
	const ctx = getAudioCtx();
	// Only schedule when running so suspended contexts never burst stacked audio on resume
	if (!ctx || ctx.state !== "running") return;
	const buf = getCachedVariant(ctx, type, cutIndex);
	if (!buf) return;
	const src = ctx.createBufferSource();
	const gain = ctx.createGain();
	gain.gain.value = 0.65;
	src.buffer = buf;
	src.connect(gain);
	gain.connect(ctx.destination);
	src.onended = () => {
		src.disconnect();
		gain.disconnect();
	};
	src.start();
}

/**
 * Render a frame-accurate synced PCM mono track triggered on exact video cut transition frames
 * with soft tanh limiting to prevent clipping at high cuts/s.
 */
export function renderSyncedTrack(
	type: SoundType,
	durationSec: number,
	cutsPerSecond: number,
	fps: number,
	sampleRate = 48000,
): Float32Array {
	const totalSamples = Math.ceil(durationSec * sampleRate);
	const track = new Float32Array(totalSamples);
	if (type === "none") return track;

	const totalFrames = Math.round(durationSec * fps);
	let prevCutIdx = -1;
	let burstCount = 0;

	for (let f = 0; f < totalFrames; f++) {
		const timeSec = f / fps;
		const cutIdx = Math.floor(timeSec * cutsPerSecond);
		if (cutIdx !== prevCutIdx) {
			prevCutIdx = cutIdx;
			const startSample = Math.floor(timeSec * sampleRate);
			const burst = synthesizeBurst(type, sampleRate, 4049 + burstCount * 131);
			burstCount++;
			for (let i = 0; i < burst.length; i++) {
				const idx = startSample + i;
				if (idx >= totalSamples) break;
				track[idx] += burst[i] * 0.72;
			}
		}
	}

	// Soft limiter to prevent hard clipping when bursts overlap at 16-24 cuts/s
	for (let i = 0; i < track.length; i++) {
		track[i] = Math.tanh(track[i]);
	}
	return track;
}
