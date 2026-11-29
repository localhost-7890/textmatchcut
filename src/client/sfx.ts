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

/** Synthesize a single cut sound burst into a mono Float32Array */
export function synthesizeBurst(
	type: SoundType,
	sampleRate: number,
	seed: number,
): Float32Array {
	if (type === "none") return new Float32Array(0);
	const rand = seededRandom(seed);
	let dur = 0.085;
	if (type === "paper") dur = 0.11;
	if (type === "shutter") dur = 0.09;
	if (type === "film") dur = 0.06;
	if (type === "typewriter") dur = 0.075;
	if (type === "flash") dur = 0.065;

	const len = Math.floor(sampleRate * dur);
	const out = new Float32Array(len);

	let lp = 0;
	let hpPrevIn = 0;
	let hpPrevOut = 0;

	for (let i = 0; i < len; i++) {
		const t = i / sampleRate;
		const white = rand() * 2 - 1;

		if (type === "paper") {
			// Bandpass rustle with soft attack & crisp decay
			const env =
				Math.sin(Math.min(1, t / 0.012) * Math.PI * 0.5) *
				Math.exp(-t * 28);
			lp = lp + 0.32 * (white - lp);
			const hp = 0.88 * (hpPrevOut + lp - hpPrevIn);
			hpPrevIn = lp;
			hpPrevOut = hp;
			out[i] = hp * env * 0.72;
		} else if (type === "shutter") {
			// Two crisp mechanical clicks 32ms apart
			const click1 = Math.exp(-t * 140) * (white * 0.6 + Math.sin(t * 2 * Math.PI * 1900) * 0.4);
			const t2 = t - 0.032;
			const click2 =
				t2 > 0
					? Math.exp(-t2 * 160) *
						(white * 0.5 + Math.sin(t2 * 2 * Math.PI * 1450) * 0.35)
					: 0;
			out[i] = (click1 + click2 * 0.75) * 0.65;
		} else if (type === "film") {
			// Subtle 16mm gate advance tick
			const env = Math.exp(-t * 95);
			const tone = Math.sin(t * 2 * Math.PI * (780 + rand() * 40)) * 0.45;
			out[i] = (tone + white * 0.35) * env * 0.55;
		} else if (type === "typewriter") {
			// Metallic transient + body thud
			const strike = Math.exp(-t * 120) * Math.sin(t * 2 * Math.PI * 3200) * 0.45;
			const thud = Math.exp(-t * 65) * Math.sin(t * 2 * Math.PI * 240) * 0.5;
			const click = Math.exp(-t * 180) * white * 0.55;
			out[i] = (strike + thud + click) * 0.65;
		} else if (type === "flash") {
			// Clean soft pop
			const freq = 520 * Math.exp(-t * 45) + 95;
			const env = Math.exp(-t * 58);
			out[i] = (Math.sin(t * 2 * Math.PI * freq) * 0.65 + white * 0.15) * env * 0.6;
		}
	}
	return out;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
	const Ctx =
		window.AudioContext ||
		(window as unknown as { webkitAudioContext?: typeof AudioContext })
			.webkitAudioContext;
	if (!Ctx) return null;
	if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
	if (sharedAudioCtx.state === "suspended") {
		void sharedAudioCtx.resume();
	}
	return sharedAudioCtx;
}

export function playSfxPreview(type: SoundType): void {
	if (type === "none") return;
	const ctx = getAudioCtx();
	if (!ctx) return;
	const sr = ctx.sampleRate;
	// Play 3 rapid cuts so user hears the rhythm
	for (let k = 0; k < 3; k++) {
		const samples = synthesizeBurst(type, sr, 9101 + k * 77);
		const buf = ctx.createBuffer(1, samples.length, sr);
		buf.getChannelData(0).set(samples);
		const src = ctx.createBufferSource();
		src.buffer = buf;
		src.connect(ctx.destination);
		src.start(ctx.currentTime + k * 0.1);
	}
}

export function playSingleCutSfx(type: SoundType, seed: number): void {
	if (type === "none") return;
	const ctx = getAudioCtx();
	if (!ctx) return;
	const sr = ctx.sampleRate;
	const samples = synthesizeBurst(type, sr, seed);
	if (samples.length === 0) return;
	const buf = ctx.createBuffer(1, samples.length, sr);
	buf.getChannelData(0).set(samples);
	const src = ctx.createBufferSource();
	src.buffer = buf;
	const gain = ctx.createGain();
	gain.gain.value = 0.55;
	src.connect(gain);
	gain.connect(ctx.destination);
	src.start();
}

/** Render a full synced PCM mono track matching every cut transition timestamp */
export function renderSyncedTrack(
	type: SoundType,
	durationSec: number,
	cutsPerSecond: number,
	sampleRate = 48000,
): Float32Array {
	const totalSamples = Math.ceil(durationSec * sampleRate);
	const track = new Float32Array(totalSamples);
	if (type === "none") return track;

	const cutInterval = 1 / Math.max(1, cutsPerSecond);
	const numCuts = Math.ceil(durationSec / cutInterval);

	for (let c = 0; c < numCuts; c++) {
		const startSample = Math.floor(c * cutInterval * sampleRate);
		const burst = synthesizeBurst(type, sampleRate, 4049 + c * 131);
		for (let i = 0; i < burst.length; i++) {
			const idx = startSample + i;
			if (idx >= totalSamples) break;
			track[idx] = Math.max(-0.98, Math.min(0.98, track[idx] + burst[i]));
		}
	}
	return track;
}
