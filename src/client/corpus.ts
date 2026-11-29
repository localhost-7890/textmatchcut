export type LangCode =
	| "auto"
	| "en"
	| "es"
	| "pt"
	| "fr"
	| "de"
	| "it"
	| "id"
	| "zh"
	| "ja"
	| "ko";

export const LANGUAGE_LABELS: Record<LangCode, string> = {
	auto: "Auto (match text)",
	en: "English",
	es: "Español",
	pt: "Português",
	fr: "Français",
	de: "Deutsch",
	it: "Italiano",
	id: "Bahasa Indonesia",
	zh: "中文",
	ja: "日本語",
	ko: "한국어",
};

const CORPORA: Record<Exclude<LangCode, "auto">, string[]> = {
	en: [
		"The quarterly dispatch noted how rapidly independent studios reshaped modern storytelling across every screen.",
		"Archival records from the late twentieth century reveal a quiet shift in how audiences process visual headlines.",
		"Analysts reviewing the market report pointed out that clarity and pacing decide whether a viewer stays past second two.",
		"In the evening edition, correspondents traced the surge of documentary clips edited directly inside a web browser.",
		"Editors once spent hours aligning printed columns on physical light tables before optical printers captured one frame.",
		"Global supply chains, energy grids, and creative workflows converged around lightweight tools built purely for speed.",
		"Behind every memorable opening sequence lies a single typographic anchor holding the viewer's gaze completely steady.",
		"Financial pages carried columns of dense commentary while photographers documented the restless rhythm of city newsrooms.",
		"Researchers studying attention spans observed that rhythmic print typography captures curiosity faster than flat captions.",
		"Morning briefings across London, New York, and Tokyo highlighted a renewed fascination with tactile print aesthetics.",
		"Special correspondents compiled field notes from microfilm vaults, municipal libraries, and investigative journalism desks.",
		"The annual review emphasized that small teams armed with focused craft regularly outperform sprawling legacy suites.",
		"Declassified cabinet memos released this autumn shed fresh light on decisions taken behind closed conference doors.",
		"Economic historians compared three decades of industrial cycles to explain why sudden inflection points catch consensus off guard.",
		"Broadcast producers remarked that sharp acoustic transitions double perceived sharpness even on compressed mobile feeds.",
		"Weekend supplements featured long-form interviews with typographers who still cut metal matrices by hand in small workshops.",
		"Court transcripts filed late Friday evening detailed a timeline spanning four continents and dozens of shell subsidiaries.",
		"Urban planners reviewing transit blueprints argued that small structural tweaks unlock capacity faster than mega-projects.",
		"Science correspondents tracked ocean temperature buoys across the Pacific as seasonal weather models recalibrated.",
		"Independent filmmakers credited browser-native codecs for turning rough script drafts into polished proof-of-concept reels.",
		"Trade desks reacted swiftly after overnight central bank statements signaled a measured pause in quarterly adjustments.",
		"Archivists digitizing century-old broadsheets noted how warm pulp paper and bold serif headlines age with rare dignity.",
		"Media strategists measured scroll-stop rates across ten thousand vertical clips and found typography led every category.",
		"Investigative editors cross-checked shipping manifests, satellite logs, and public filings before clearing the front page.",
		"Design historians traced the modern highlight cut back to experimental print montages filmed on sixteen-millimeter stock.",
		"Technology columnists observed that zero-latency local tools are quietly replacing heavy cloud render queues.",
		"Regional editions from Chicago to Singapore printed special inserts examining how creators build loyal niche audiences.",
		"Market observers warned that headline volatility often masks deeper structural shifts unfolding quietly over years.",
		"Editorial illustrators paired ink sketches with crisp newspaper excerpts to give complex policy explainers human scale.",
		"Front-page layouts balanced dense three-column reporting against bold focal callouts engineered to arrest a passing glance.",
		"Documentary directors noted that aligning visual cuts to musical beats turns plain facts into visceral momentum.",
		"Late-night news desks verified breaking wire dispatches as printing presses rolled through the final deadline window.",
		"Cultural critics pointed to tactile paper grain as an antidote to glossy, interchangeable synthetic templates.",
		"Public records requests uncovered annotated margin notes that reframed the entire narrative of the landmark inquiry.",
		"Production houses testing high-frame-rate exports confirmed deterministic rendering eliminates stutter on fast pans.",
		"Sunday readers lingered longest on stories opened by a stark, unmistakable visual thesis anchored in a single word.",
	],
	es: [
		"La edición matutina destacó cómo los creadores independientes transforman el ritmo visual en videos breves.",
		"Los archivos de prensa muestran el atractivo duradero de la tipografía clásica combinada con cortes precisos.",
		"Analistas culturales señalaron que el primer segundo define la retención de la audiencia en redes verticales.",
		"Cada titular impreso conserva una textura editorial única cuando el ojo sigue una sola palabra resaltada.",
		"Redacciones de Madrid, Ciudad de México y Buenos Aires revisaron nuevas tendencias de narrativa documental.",
		"Las herramientas modernas en el navegador permiten editar secuencias limpias sin subir archivos a la nube.",
		"Los editores combinan columnas de periódico clásico con ritmos sonoros sincronizados al pulso musical.",
		"Informes especiales analizaron por qué el contraste tipográfico detiene el desplazamiento en pantalla móvil.",
	],
	pt: [
		"A edição especial destacou como criadores independentes aceleram o ritmo narrativo com cortes tipográficos.",
		"Arquivos de jornal revelam a força visual de uma única palavra destacada no centro do enquadramento.",
		"Especialistas em mídia observaram que a textura editorial prende a atenção logo no primeiro segundo.",
		"Redações em São Paulo e Lisboa acompanham a ascensão dos efeitos de recorte de papel em vídeos curtos.",
		"Ferramentas direto no navegador tornam a criação audiovisual imediata, leve e acessível sem marca d'água.",
		"Colunistas destacaram como o ritmo sincronizado ao BPM transforma manchetes comuns em aberturas memoráveis.",
	],
	fr: [
		"L'édition du matin souligne comment les créateurs réinventent le montage éditorial grâce à la typographie animée.",
		"Dans les archives de presse, un seul mot surligné suffit à capter le regard au milieu d'une page dense.",
		"Les réalisateurs de formats courts privilégient des coupes nettes synchronisées sur le tempo sonore.",
		"De Paris à Montréal, l'esthétique du papier journal inspire une nouvelle vague de vidéos documentaires.",
		"Le rendu local dans le navigateur assure une exportation fluide sans file d'attente ni filigrane.",
		"Les archives imprimées offrent une grain authentique qui tranche avec les effets numériques uniformes.",
	],
	de: [
		"Die Morgenausgabe beleuchtet, wie unabhängige Videomacher mit präzisem Text-Schnitt sofort Aufmerksamkeit gewinnen.",
		"Zeitungsarchive zeigen die zeitlose Wirkung klassischer Typografie rund um ein einzelnes markiertes Wort.",
		"Medienanalysten betonen, dass Rhythmus und Bildschärfe in den ersten zwei Sekunden über Reichweite entscheiden.",
		"Von Berlin bis Zürich setzen Kurzform-Kanäle auf taktile Papierästhetik und saubere 60-fps-Schnitte.",
		"Direkt im Browser gerenderte Clips bleiben privat, gestochen scharf und ohne Wasserzeichen exportierbar.",
		"Redaktionen verbinden klassische Druckspalten mit moderner Bewegungsgrafik für einprägsame Einleitungen.",
	],
	it: [
		"L'edizione serale racconta come i creator moderni usino tagli tipografici rapidi per aprire i propri video.",
		"Negli archivi editoriali una singola parola evidenziata diventa il punto focale che guida lo sguardo.",
		"Gli esperti di montaggio confermano che l'estetica da giornale stampato aumenta la tenuta nei primi secondi.",
		"Da Milano a Roma cresce l'interesse per strumenti leggeri nel browser capaci di esportare in alta definizione.",
		"La sincronizzazione tra tagli visivi e battito musicale dona energia immediata alle sequenze documentarie.",
	],
	id: [
		"Edisi pagi menyoroti bagaimana kreator independen memanfaatkan potongan teks bergaya koran untuk menarik perhatian.",
		"Arsip cetak lama memberi tekstur visual yang kuat ketika satu kata utama disorot tepat di tengah layar.",
		"Pengamat media digital mencatat bahwa dua detik pertama menentukan apakah penonton terus menyaksikan video.",
		"Penyuntingan langsung di browser membuat proses ekspor cepat, tajam, dan bebas tanda air kapan saja.",
		"Perpaduan tipografi cetak dan efek suara kertas memberi karakter editorial pada video pendek modern.",
	],
	zh: [
		"本期专题报道记录了独立创作者如何用极简排版与高频节奏在短视频开场两秒内抓住观众视线。",
		"翻开旧报纸与杂志档案，纸张纹理、铅字油墨与荧光标记共同构成了极具辨识度的纪录片视觉语言。",
		"剪辑师指出，将核心关键词牢牢锁定在画面光学中心，能让快速切换的页面段落形成强烈的视觉锚点。",
		"从信息图表到深度解说，纯前端浏览器渲染技术让高清无水印视频导出变得像输入文字一样即时顺滑。",
		"晚报评论栏提到，当画面切点与背景鼓点精确对齐时，文字匹配剪辑能显著提升完播率与停留时长。",
		"越来越多内容团队开始回归克制、锋利的纸媒排版美学，以替代千篇一律的炫光滤镜与模板字幕。",
		"深度调查栏目梳理了近十年数字内容形态演进，发现强辨识度的首屏排版能大幅降低划走率。",
		"档案室珍藏的铅印特刊展示了多栏新闻排版的力量，让每个关键概念在瞬间跳出纸面。",
		"制片人实测表明，配合清脆的翻纸声与快门声效，纯文字画面同样能制造电影级张力。",
		"周末特刊专访了多位视觉导演，探讨如何用极短的字词定格整期节目的核心悬念。",
	],
	ja: [
		"朝刊の特集記事では、独立系クリエイターが紙面風の高速カットで冒頭二秒の注目を掴む手法を紹介した。",
		"新聞や雑誌のアーカイブが持つ印刷の質感は、中央の一語をハイライトすることで鮮烈な視覚効果を生む。",
		"編集者は、文字の位置を画面中央に固定したまま背景の紙面を切り替えることで視線誘導が安定すると語る。",
		"ブラウザ上で完結する高速レンダリングにより、透かしなしの高精細動画を数秒で書き出せる時代になった。",
		"音楽のビートに合わせてページをめくる演出は、ドキュメンタリーや解説動画の冒頭に強い説得力を与える。",
		"紙の粒子感と明朝体・ゴシック体の対比が、短い映像に豊かな情報密度と記憶に残る余韻をもたらす。",
	],
	ko: [
		"조간 특집 기사는 독립 크리에이터들이 신문 타이포그래피 컷으로 첫 2초의 시선을 사로잡는 방식을 조명했다.",
		"인쇄 아카이브의 종이 질감과 선명한 형광펜 강조는 짧은 다큐멘터리 영상에 강한 몰입감을 불어넣는다.",
		"편집 전문가들은 핵심 단어를 화면 정중앙에 고정하고 배경 문장을 빠르게 전환할 때 집중도가 높아진다고 분석한다.",
		"브라우저에서 직접 렌더링하는 방식은 워터마크 없이 선명한 고화질 영상을 즉시 내려받을 수 있게 해준다.",
		"종이 넘김 효과음과 리듬감 있는 컷 전환이 결합되면 짧은 도입부만으로도 강한 집중력을 이끌어낼 수 있다.",
	],
};

export const MASTHEADS_BY_LANG: Record<Exclude<LangCode, "auto">, string[]> = {
	en: [
		"THE MORNING DISPATCH",
		"DAILY CHRONICLE",
		"METROPOLITAN REVIEW",
		"ARCHIVAL GAZETTE",
		"THE EVENING LEDGER",
		"GLOBAL OBSERVER",
		"EDITORIAL TIMES",
		"SUNDAY DIGEST",
	],
	es: ["EL DIARIO MATUTINO", "CRÓNICA EDITORIAL", "GACETA ARCHIVO", "OBSERVADOR GLOBAL"],
	pt: ["DIÁRIO DA MANHÃ", "CRÔNICA EDITORIAL", "GAZETA DE ARQUIVO", "OBSERVADOR GLOBAL"],
	fr: ["LE JOURNAL DU MATIN", "CHRONIQUE ÉDITORIALE", "LA GAZETTE", "L'OBSERVATEUR"],
	de: ["MORGENBLATT", "ARCHIV-CHRONIK", "ZEITUNGSSCHAU", "DER BEOBACHTER"],
	it: ["IL MATTINO EDITORIALE", "CRONACA D'ARCHIVIO", "GAZZETTA SERALE", "OSSERVATORE"],
	id: ["HARIAN PAGI", "KRONIK ARSIP", "WARTA EDITORIAL", "PENGAMAT GLOBAL"],
	zh: ["时代纪实周刊", "都市观察报", "深度档案特刊", "每日经济评论", "周末视界副刊"],
	ja: ["朝刊アーカイブ特集", "都市ジャーナル", "現代記録新聞", "週末レビュー"],
	ko: ["조간 아카이브 특집", "메트로 저널", "현대 기록 신문", "위클리 리뷰"],
};

export const BYLINES_BY_LANG: Record<Exclude<LangCode, "auto">, string[]> = {
	en: [
		"By Editorial Desk · Special Report",
		"By Staff Correspondent · Archive Edition",
		"By Metro Bureau · Investigative Desk",
		"By Senior Columnist · Weekend Review",
	],
	es: [
		"Por Redacción Central · Informe Especial",
		"Por Corresponsal · Edición de Archivo",
	],
	pt: [
		"Por Redação Central · Reportagem Especial",
		"Por Correspondente · Edição de Arquivo",
	],
	fr: [
		"Par la Rédaction · Dossier Spécial",
		"Par Correspondant · Édition d'Archive",
	],
	de: [
		"Von der Redaktion · Sonderbericht",
		"Von Korrespondenten · Archivausgabe",
	],
	it: [
		"Dalla Redazione · Rapporto Speciale",
		"Dal Corrispondente · Edizione d'Archivio",
	],
	id: [
		"Oleh Redaksi Utama · Laporan Khusus",
		"Oleh Koresponden · Edisi Arsip",
	],
	zh: [
		"本报深度编辑部 · 专题报道",
		"特约观察员 · 档案特刊",
	],
	ja: [
		"編集部特集班 · 特別リポート",
		"特約記者 · アーカイブ版",
	],
	ko: [
		"편집부 특별취재팀 · 심층 리포트",
		"특파원 보도 · 아카이브 에디션",
	],
};

export function detectLanguage(text: string): Exclude<LangCode, "auto"> {
	if (/[\uAC00-\uD7AF]/.test(text)) return "ko";
	if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return "ja";
	if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
	if (/[ñ¿¡]/i.test(text)) return "es";
	if (/[ãõ]/i.test(text)) return "pt";
	if (/[äöüß]/i.test(text)) return "de";
	if (/[êëîïôûœ]/i.test(text) || /\b(le|la|les|des|une|dans|avec|pour|est|sont)\b/i.test(text)) {
		return "fr";
	}
	if (/[ç]/i.test(text)) return "pt";
	if (/[ìò]/i.test(text) || /\b(gli|della|degli|nella|che|sono|perché|anche)\b/i.test(text)) {
		return "it";
	}
	if (/[áéíóú]/i.test(text)) return "es";
	return "en";
}

export function isCjkLang(lang: Exclude<LangCode, "auto">): boolean {
	return lang === "zh" || lang === "ja" || lang === "ko";
}

/**
 * Split custom background text cleanly across both CJK (no spaces after 。！？)
 * and Latin paragraphs. If user pastes one long single paragraph, slice into
 * varied overlapping editorial windows so adjacent rows never repeat identically.
 */
export function getCorpusSentences(
	lang: LangCode,
	phrase: string,
	customBackground: string,
): { sentences: string[]; resolvedLang: Exclude<LangCode, "auto"> } {
	const resolvedLang = lang === "auto" ? detectLanguage(phrase) : lang;
	const trimmed = customBackground.trim();

	if (trimmed.length >= 8) {
		const rawParts = trimmed
			.split(/\n+/)
			.flatMap((block) => block.split(/([.!?。！？]+)/))
			.reduce<string[]>((acc, part) => {
				if (/^[.!?。！？]+$/.test(part) && acc.length > 0) {
					acc[acc.length - 1] += part;
				} else if (part.trim().length > 0) {
					acc.push(part.trim());
				}
				return acc;
			}, [])
			.filter((s) => s.length >= 6);

		// If user gave 1-3 long sentences, generate varied sliding word/char windows so rows look distinct
		if (rawParts.length < 6) {
			const joined = trimmed.replace(/\s+/g, " ");
			const slices: string[] = [...rawParts];
			const isCjk = /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(joined);
			if (isCjk) {
				const win = 28;
				const step = Math.max(5, Math.floor(joined.length / 8));
				for (let start = 0; slices.length < 10 && start < joined.length; start += step) {
					const rotated = joined.slice(start) + " " + joined.slice(0, start);
					slices.push(rotated.slice(0, win * 2).trim());
				}
			} else {
				const words = joined.split(/\s+/).filter(Boolean);
				if (words.length >= 5) {
					const step = Math.max(2, Math.floor(words.length / 8));
					for (let offset = 0; slices.length < 10 && offset < words.length; offset += step) {
						const rotated = [...words.slice(offset), ...words.slice(0, offset)];
						slices.push(rotated.slice(0, Math.min(18, rotated.length)).join(" "));
					}
				}
			}
			if (slices.length > 0) return { sentences: slices, resolvedLang };
			return { sentences: CORPORA[resolvedLang] ?? CORPORA.en, resolvedLang };
		}

		return { sentences: rawParts, resolvedLang };
	}

	return { sentences: CORPORA[resolvedLang] ?? CORPORA.en, resolvedLang };
}
