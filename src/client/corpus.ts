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
	auto: "Auto (match my text)",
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
		"Analysts reviewing the market report pointed out that clarity and pacing decide whether a reader stays past second two.",
		"In the evening edition, correspondents traced the surge of short documentary clips edited entirely inside a web browser.",
		"Editors once spent hours aligning printed columns on physical light tables before optical printers captured a single frame.",
		"Global supply chains, energy grids, and creative workflows converged around lightweight tools built for speed.",
		"Behind every memorable opening sequence lies a single typographic anchor holding the viewer's gaze steady.",
		"Financial pages carried columns of dense commentary while photographers documented the rhythm of city newsrooms.",
		"Researchers studying attention spans observed that rhythmic typography captures curiosity faster than static captions.",
		"Morning briefings across London, New York, and Tokyo highlighted a renewed fascination with tactile print aesthetics.",
		"Special correspondents compiled field notes from print archives, microfilm vaults, and digital journalism desks.",
		"The annual review emphasized that small teams armed with focused craft regularly outperform sprawling legacy suites.",
	],
	es: [
		"La edición matutina destacó cómo los creadores independientes transforman el ritmo visual en videos breves.",
		"Los archivos de prensa muestran el atractivo duradero de la tipografía clásica combinada con cortes precisos.",
		"Analistas culturales señalaron que el primer segundo define la retención de la audiencia en redes verticales.",
		"Cada titular impreso conserva una textura editorial única cuando el ojo sigue una sola palabra resaltada.",
		"Redacciones de Madrid, Ciudad de México y Buenos Aires revisaron nuevas tendencias de narrativa documental.",
		"Las herramientas modernas en el navegador permiten editar secuencias limpias sin subir archivos a la nube.",
	],
	pt: [
		"A edição especial destacou como criadores independentes aceleram o ritmo narrativo com cortes tipográficos.",
		"Arquivos de jornal revelam a força visual de uma única palavra destacada no centro do enquadramento.",
		"Especialistas em mídia observaram que a textura editorial prende a atenção logo no primeiro segundo.",
		"Redações em São Paulo e Lisboa acompanham a ascensão dos efeitos de recorte de papel em vídeos curtos.",
		"Ferramentas direto no navegador tornam a criação audiovisual imediata, leve e acessível a qualquer pessoa.",
	],
	fr: [
		"L'édition du matin souligne comment les créateurs réinventent le montage éditorial grâce à la typographie animée.",
		"Dans les archives de presse, un seul mot surligné suffit à capter le regard au milieu d'une page dense.",
		"Les réalisateurs de formats courts privilégient des coupes nettes synchronisées sur le tempo sonore.",
		"De Paris à Montréal, l'esthétique du papier journal inspire une nouvelle vague de vidéos documentaires.",
		"Le rendu local dans le navigateur assure une exportation fluide sans file d'attente ni filigrane.",
	],
	de: [
		"Die Morgenausgabe beleuchtet, wie unabhängige Videomacher mit präzisem Text-Schnitt sofort Aufmerksamkeit gewinnen.",
		"Zeitungsarchive zeigen die zeitlose Wirkung klassischer Typografie rund um ein einzelnes markiertes Wort.",
		"Medienanalysten betonen, dass Rhythmus und Bildschärfe in den ersten zwei Sekunden über Reichweite entscheiden.",
		"Von Berlin bis Zürich setzen Kurzform-Kanäle auf taktile Papierästhetik und saubere 60-fps-Schnitte.",
		"Direkt im Browser gerenderte Clips bleiben privat, gestochen scharf und ohne Wasserzeichen exportierbar.",
	],
	it: [
		"L'edizione serale racconta come i creator moderni usino tagli tipografici rapidi per aprire i propri video.",
		"Negli archivi editoriali una singola parola evidenziata diventa il punto focale che guida lo sguardo.",
		"Gli esperti di montaggio confermano che l'estetica da giornale stampato aumenta la tenuta nei primi secondi.",
		"Da Milano a Roma cresce l'interesse per strumenti leggeri nel browser capaci di esportare in alta definizione.",
	],
	id: [
		"Edisi pagi menyoroti bagaimana kreator independen memanfaatkan potongan teks bergaya koran untuk menarik perhatian.",
		"Arsip cetak lama memberi tekstur visual yang kuat ketika satu kata utama disorot tepat di tengah layar.",
		"Pengamat media digital mencatat bahwa dua detik pertama menentukan apakah penonton terus menyaksikan video.",
		"Penyuntingan langsung di browser membuat proses ekspor cepat, tajam, dan bebas tanda air kapan saja.",
	],
	zh: [
		"本期专题报道记录了独立创作者如何用极简排版与高频节奏在短视频开场两秒内抓住观众视线。",
		"翻开旧报纸与杂志档案，纸张纹理、铅字油墨与荧光标记共同构成了极具辨识度的纪录片视觉语言。",
		"剪辑师指出，将核心关键词牢牢锁定在画面光学中心，能让快速切换的页面段落形成强烈的视觉锚点。",
		"从信息图表到深度解说，纯前端浏览器渲染技术让高清无水印视频导出变得像输入文字一样即时顺滑。",
		"晚报评论栏提到，当画面切点与背景鼓点精确对齐时，文字匹配剪辑能显著提升完播率与停留时长。",
		"越来越多内容团队开始回归克制、锋利的纸媒排版美学，以替代千篇一律的炫光滤镜与模板字幕。",
	],
	ja: [
		"朝刊の特集記事では、独立系クリエイターが紙面風の高速カットで冒頭二秒の注目を掴む手法を紹介した。",
		"新聞や雑誌のアーカイブが持つ印刷の質感は、中央の一語をハイライトすることで鮮烈な視覚効果を生む。",
		"編集者は、文字の位置を画面中央に固定したまま背景の紙面を切り替えることで視線誘導が安定すると語る。",
		"ブラウザ上で完結する高速レンダリングにより、透かしなしの高精細動画を数秒で書き出せる時代になった。",
	],
	ko: [
		"조간 특집 기사는 독립 크리에이터들이 신문 타이포그래피 컷으로 첫 2초의 시선을 사로잡는 방식을 조명했다.",
		"인쇄 아카이브의 종이 질감과 선명한 형광펜 강조는 짧은 다큐멘터리 영상에 강한 몰입감을 불어넣는다.",
		"편집 전문가들은 핵심 단어를 화면 정중앙에 고정하고 배경 문장을 빠르게 전환할 때 집중도가 높아진다고 분석한다.",
		"브라우저에서 직접 렌더링하는 방식은 워터마크 없이 선명한 고화질 영상을 즉시 내려받을 수 있게 해준다.",
	],
};

export function detectLanguage(text: string): Exclude<LangCode, "auto"> {
	if (/[\uAC00-\uD7AF]/.test(text)) return "ko";
	if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return "ja";
	if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
	return "en";
}

export function getCorpusSentences(
	lang: LangCode,
	phrase: string,
	customBackground: string,
): string[] {
	const cleaned = customBackground
		.split(/\n+|(?<=[.!?。！？])\s+/)
		.map((s) => s.trim())
		.filter((s) => s.length >= 6);
	if (cleaned.length > 0) return cleaned;

	const resolved = lang === "auto" ? detectLanguage(phrase) : lang;
	return CORPORA[resolved] ?? CORPORA.en;
}

export const NEWSPAPER_MASTHEADS = [
	"THE MORNING DISPATCH",
	"DAILY CHRONICLE",
	"METROPOLITAN REVIEW",
	"ARCHIVAL GAZETTE",
	"THE EVENING LEDGER",
	"GLOBAL OBSERVER",
	"EDITORIAL TIMES",
	"SUNDAY DIGEST",
	"QUARTERLY JOURNAL",
	"THE PRESS HERALD",
];
