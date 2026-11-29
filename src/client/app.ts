import type { LangCode } from "./corpus.ts";
import {
	buildCutSequence,
	exportVideo,
	getPreviewDimensions,
	renderFrame,
	type AspectRatio,
	type CutLayout,
	type ExportFormat,
	type MatchCutConfig,
	type PaperTheme,
	type Resolution,
} from "./engine.ts";
import { playSfxPreview, playSingleCutSfx, type SoundType } from "./sfx.ts";

interface RecentItem {
	id: string;
	phrase: string;
	highlightWord: string;
	aspect: AspectRatio;
	cutsPerSecond: number;
	paperTheme: PaperTheme;
	highlightColor: string;
	thumb: string;
	createdAt: number;
}

const RECENT_KEY = "tmc_recent_cuts_v1";

function loadRecents(): RecentItem[] {
	try {
		const raw = localStorage.getItem(RECENT_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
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
		// ignore storage quota errors
	}
}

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

	// Read optional page-level preset defaults from data attributes on #studio-root
	const root = document.getElementById("studio-root");
	const defaultPhrase = root?.dataset.defaultPhrase || "Highlight a word";
	const defaultHighlight = root?.dataset.defaultHighlight || "word";
	const defaultAspect = (root?.dataset.defaultAspect as AspectRatio) || "9:16";
	const defaultCuts = Number(root?.dataset.defaultCuts || "12");
	const defaultTheme = (root?.dataset.defaultTheme as PaperTheme) || "mixed";

	const cfg: MatchCutConfig = {
		phrase: phraseInput.value.trim() || defaultPhrase,
		highlightWord: defaultHighlight,
		aspect: defaultAspect,
		resolution: "1080p",
		fps: 30,
		format: "mp4",
		language: "auto",
		sound: "paper",
		cutsPerSecond: defaultCuts,
		duration: 3.0,
		zoom: 1.35,
		blur: 0.8,
		highlightColor: "#FFE548",
		paperTheme: defaultTheme,
		customBackground: "",
		seed: Math.floor(Math.random() * 1_000_000) + 17,
	};

	let layouts: CutLayout[] = buildCutSequence(cfg);
	let playing = true;
	let soundEnabledInPreview = false;
	let startTs = performance.now();
	let lastCutIndex = -1;
	let isExporting = false;

	const wordPillsEl = document.getElementById("word-pills");
	const charCountEl = document.getElementById("char-count");
	const previewMetaEl = document.getElementById("preview-meta");
	const playPauseBtn = document.getElementById("btn-play-pause");
	const soundToggleBtn = document.getElementById("btn-preview-sound");
	const regenerateBtn = document.getElementById("btn-regenerate");
	const downloadBtn = document.getElementById(
		"btn-download",
	) as HTMLButtonElement | null;
	const progressWrap = document.getElementById("progress-wrap");
	const progressFill = document.getElementById("progress-fill");
	const progressText = document.getElementById("progress-text");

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

	function syncCanvasSize(): void {
		const { width, height } = getPreviewDimensions(cfg.aspect);
		canvas.width = width;
		canvas.height = height;
		if (previewMetaEl) {
			previewMetaEl.textContent = `${cfg.aspect} · ${cfg.resolution} · ${cfg.fps} fps · ${cfg.cutsPerSecond} cuts/s`;
		}
	}

	function rebuild(): void {
		layouts = buildCutSequence(cfg);
		startTs = performance.now();
		lastCutIndex = -1;
		syncCanvasSize();
		renderFrame(ctx, canvas.width, canvas.height, cfg, layouts, 0);
	}

	function renderWordPills(): void {
		if (!wordPillsEl) return;
		const text = cfg.phrase.trim();
		const words = text.split(/\s+/).filter(Boolean);
		if (
			words.length > 0 &&
			!words.some((w) => w.toLowerCase() === cfg.highlightWord.toLowerCase()) &&
			cfg.highlightWord.toLowerCase() !== text.toLowerCase()
		) {
			cfg.highlightWord = words[words.length - 1];
		}

		wordPillsEl.innerHTML = "";
		if (words.length > 1) {
			const allBtn = document.createElement("button");
			allBtn.type = "button";
			allBtn.className = `word-pill${cfg.highlightWord.toLowerCase() === text.toLowerCase() ? " active" : ""}`;
			allBtn.textContent = "All words";
			allBtn.addEventListener("click", () => {
				cfg.highlightWord = text;
				renderWordPills();
				rebuild();
			});
			wordPillsEl.appendChild(allBtn);
		}

		for (const word of words) {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = `word-pill${cfg.highlightWord.toLowerCase() === word.toLowerCase() ? " active" : ""}`;
			btn.textContent = word;
			btn.addEventListener("click", () => {
				cfg.highlightWord = word;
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
			card.innerHTML = `<img class="recent-thumb" src="${item.thumb}" width="44" height="44" alt="Saved text match cut preview"><div class="recent-info"><div class="recent-phrase"></div><div class="recent-sub">${item.aspect} · ${item.cutsPerSecond} cuts/s</div></div>`;
			const titleEl = card.querySelector(".recent-phrase");
			if (titleEl) titleEl.textContent = item.phrase;
			card.addEventListener("click", () => {
				cfg.phrase = item.phrase;
				cfg.highlightWord = item.highlightWord;
				cfg.aspect = item.aspect;
				cfg.cutsPerSecond = item.cutsPerSecond;
				cfg.paperTheme = item.paperTheme;
				cfg.highlightColor = item.highlightColor;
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
		if (charCountEl) charCountEl.textContent = `${cfg.phrase.length}/40`;
	}

	// Input listeners
	phraseInput.addEventListener("input", () => {
		cfg.phrase = phraseInput.value.slice(0, 40);
		if (charCountEl) charCountEl.textContent = `${cfg.phrase.length}/40`;
		renderWordPills();
		rebuild();
	});

	// `/` keyboard shortcut to focus input
	document.addEventListener("keydown", (e) => {
		if (
			e.key === "/" &&
			document.activeElement?.tagName !== "INPUT" &&
			document.activeElement?.tagName !== "TEXTAREA"
		) {
			e.preventDefault();
			phraseInput.focus();
			phraseInput.select();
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
				renderFrame(ctx, canvas.width, canvas.height, cfg, layouts, 0);
			});
		});

	langSelect?.addEventListener("change", () => {
		cfg.language = (langSelect.value as LangCode) || "auto";
		rebuild();
	});

	soundSelect?.addEventListener("change", () => {
		cfg.sound = (soundSelect.value as SoundType) || "paper";
	});

	sfxPreviewBtn?.addEventListener("click", () => {
		playSfxPreview(cfg.sound);
	});

	formatSelect?.addEventListener("change", () => {
		cfg.format = (formatSelect.value as ExportFormat) || "mp4";
	});

	paperSelect?.addEventListener("change", () => {
		cfg.paperTheme = (paperSelect.value as PaperTheme) || "mixed";
		rebuild();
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
	});

	blurSlider?.addEventListener("input", () => {
		cfg.blur = Number(blurSlider.value) || 0;
		syncControlsToConfig();
	});

	playPauseBtn?.addEventListener("click", () => {
		playing = !playing;
		playPauseBtn.textContent = playing ? "Pause" : "Play";
		if (playing) startTs = performance.now();
	});

	soundToggleBtn?.addEventListener("click", () => {
		soundEnabledInPreview = !soundEnabledInPreview;
		soundToggleBtn.textContent = soundEnabledInPreview
			? "Preview SFX: On"
			: "Preview SFX: Off";
		if (soundEnabledInPreview) playSingleCutSfx(cfg.sound, 101);
	});

	regenerateBtn?.addEventListener("click", () => {
		cfg.seed = Math.floor(Math.random() * 1_000_000) + 1;
		rebuild();
	});

	// Example prompt buttons & platform preset buttons
	document
		.querySelectorAll<HTMLButtonElement>("[data-example-phrase]")
		.forEach((btn) => {
			btn.addEventListener("click", () => {
				cfg.phrase = btn.dataset.examplePhrase || "Highlight a word";
				cfg.highlightWord = btn.dataset.exampleHighlight || "";
				if (btn.dataset.exampleColor) {
					cfg.highlightColor = btn.dataset.exampleColor;
				}
				if (btn.dataset.exampleTheme) {
					cfg.paperTheme = btn.dataset.exampleTheme as PaperTheme;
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

	// Export / Download handler (ZERO ad wall, 100% browser-local)
	downloadBtn?.addEventListener("click", async () => {
		if (isExporting) return;
		isExporting = true;
		downloadBtn.disabled = true;
		const origLabel = downloadBtn.textContent || "Download Video";
		downloadBtn.textContent = "Rendering...";
		progressWrap?.classList.add("visible");

		try {
			const { blob, ext } = await exportVideo(cfg, layouts, (pct, msg) => {
				if (progressFill) progressFill.style.width = `${pct}%`;
				if (progressText) progressText.textContent = msg;
			});

			const slug =
				(cfg.highlightWord || cfg.phrase || "text-match-cut")
					.toLowerCase()
					.replace(/[^a-z0-9]+/g, "-")
					.replace(/^-|-$/g, "") || "text-match-cut";

			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `${slug}-match-cut-${cfg.resolution}.${ext}`;
			document.body.appendChild(a);
			a.click();
			a.remove();
			setTimeout(() => URL.revokeObjectURL(url), 5000);

			// Save thumbnail into local recent creations gallery
			renderFrame(ctx, canvas.width, canvas.height, cfg, layouts, 0);
			saveRecent({
				id: String(Date.now()),
				phrase: cfg.phrase,
				highlightWord: cfg.highlightWord,
				aspect: cfg.aspect,
				cutsPerSecond: cfg.cutsPerSecond,
				paperTheme: cfg.paperTheme,
				highlightColor: cfg.highlightColor,
				thumb: canvas.toDataURL("image/jpeg", 0.55),
				createdAt: Date.now(),
			});
			renderRecents();

			if (progressFill) progressFill.style.width = "100%";
			if (progressText) {
				progressText.textContent = `Downloaded ${slug}-match-cut-${cfg.resolution}.${ext} (${(blob.size / 1024).toFixed(0)} KB)`;
			}
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err);
			if (progressText) progressText.textContent = `Export failed: ${msg}`;
		} finally {
			isExporting = false;
			downloadBtn.disabled = false;
			downloadBtn.textContent = origLabel;
		}
	});

	// Live preview animation loop
	function tick(now: number): void {
		if (playing && !isExporting) {
			const elapsed = ((now - startTs) / 1000) % cfg.duration;
			renderFrame(ctx, canvas.width, canvas.height, cfg, layouts, elapsed);
			const cutIdx = Math.floor(elapsed * cfg.cutsPerSecond);
			if (soundEnabledInPreview && cutIdx !== lastCutIndex) {
				playSingleCutSfx(cfg.sound, 700 + cutIdx * 19);
			}
			lastCutIndex = cutIdx;
		}
		requestAnimationFrame(tick);
	}

	syncControlsToConfig();
	renderWordPills();
	rebuild();
	renderRecents();
	requestAnimationFrame(tick);
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", initStudio);
} else {
	initStudio();
}
