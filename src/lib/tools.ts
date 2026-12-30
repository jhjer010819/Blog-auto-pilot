export type ToolTheme = {
  accent: string;
  soft: string;
  text: string;
  border: string;
};

export type Tool = {
  id: string;
  name: string;
  description: string;
  href?: string;
  live: boolean;
  external?: boolean;
  /** 하위 주소에서 열리는 도구를 본 사이트에서 소개하는 페이지. 툴 목록 카드가 이 주소로 먼저 보낸다. */
  introHref?: string;
  image?: string;
  thumb?: string;
  imageAlt: string;
  theme: ToolTheme;
  /** 관련 글을 고를 때 제목·설명·분류·tags에서 찾는 말. */
  topicKeywords: string[];
  /** 하단 ‘같이 보면 좋은’에 보여줄 다른 툴 id. 최대 2개. */
  relatedToolIds: string[];
};

export const TOOLS: Tool[] = [
  {
    id: "kidgame",
    name: "닌텐도 게임 추천",
    description: "아이 연령과 성향에 맞는 스위치 게임을 골라 줍니다.",
    href: "https://kidgame.mymallow.cloud/",
    live: true,
    external: true,
    introHref: "/tools/kidgame/",
    image: "/images/tools/kidgame-cover.png",
    thumb: "/images/tools/kidgame-thumb.png",
    imageAlt: "닌텐도 게임 추천 일러스트",
    theme: { accent: "#e11d48", soft: "#fff1f2", text: "#be123c", border: "#fecdd3" },
    topicKeywords: ["닌텐도", "스위치", "게임"],
    relatedToolIds: ["timetable", "fieldtrip"],
  },
  {
    id: "chodeung-iphak",
    name: "초등 입학·학년 계산기",
    description: "생년월일로 입학 연도와 지금 학년을 바로 확인합니다.",
    href: "/tools/chodeung-iphak/",
    live: true,
    image: "/images/tools/chodeung-iphak-cover.png",
    thumb: "/images/tools/chodeung-iphak-thumb.png",
    imageAlt: "초등 입학·학년 계산기 일러스트",
    theme: { accent: "#2563eb", soft: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" },
    topicKeywords: ["입학", "취학", "예비소집", "학년도", "늘봄"],
    relatedToolIds: ["chosung-quiz", "yebangjeopjong"],
  },
  {
    id: "yebangjeopjong",
    name: "영유아·아이 예방접종 일정 계산기",
    description: "생년월일로 국가예방접종 표준 시기를 살펴봅니다.",
    href: "/tools/yebangjeopjong/",
    live: true,
    image: "/images/tools/yebangjeopjong-cover.png",
    thumb: "/images/tools/yebangjeopjong-thumb.png",
    imageAlt: "영유아·아이 예방접종 일정 계산기 일러스트",
    theme: { accent: "#0f766e", soft: "#f0fdfa", text: "#0f766e", border: "#99f6e4" },
    topicKeywords: ["예방접종", "접종", "인플루엔자", "독감", "백신", "취학"],
    relatedToolIds: ["chodeung-iphak", "chosung-quiz"],
  },
  {
    id: "fieldtrip",
    name: "교외체험학습 문장 메이커",
    description: "체험학습 신청서와 결과보고서 문장을 만들어 줍니다.",
    href: "https://fieldtrip.mymallow.cloud/",
    live: true,
    external: true,
    introHref: "/tools/fieldtrip/",
    image: "/images/tools/fieldtrip-cover.png",
    thumb: "/images/tools/fieldtrip-thumb.png",
    imageAlt: "교외체험학습 문장 메이커 일러스트",
    theme: { accent: "#16a34a", soft: "#f0fdf4", text: "#15803d", border: "#bbf7d0" },
    topicKeywords: ["체험학습", "현장학습", "교외체험", "나들이", "체험"],
    relatedToolIds: ["timetable", "chodeung-iphak"],
  },
  {
    id: "taro",
    name: "타로",
    description: "심심할 때 고르는 가벼운 결과 카드입니다.",
    href: "https://taro.mymallow.cloud/",
    live: true,
    external: true,
    image: "/images/tools/taro-cover.png",
    thumb: "/images/tools/taro-thumb.png",
    imageAlt: "타로 일러스트",
    theme: { accent: "#7c3aed", soft: "#f5f3ff", text: "#6d28d9", border: "#ddd6fe" },
    topicKeywords: ["타로", "운세"],
    relatedToolIds: ["kidgame", "timetable"],
  },
  {
    id: "timetable",
    name: "초등 시간표 | 마이멜로",
    description: "아이 하루 시간표를 짜는 도구입니다.",
    href: "https://timetable.mymallow.cloud/",
    live: true,
    external: true,
    introHref: "/tools/timetable/",
    image: "/images/tools/timetable-cover.png",
    thumb: "/images/tools/timetable-thumb.png",
    imageAlt: "초등 시간표 일러스트",
    theme: { accent: "#d97706", soft: "#fffbeb", text: "#b45309", border: "#fde68a" },
    topicKeywords: ["시간표", "늘봄", "수업", "교시"],
    relatedToolIds: ["chodeung-iphak", "fieldtrip"],
  },
];

/** 퀴즈는 툴과 따로 /quiz/ 아래에 둔다. 관련 링크(같이 보면 좋은)에서는 툴과 같은 모양으로 쓴다. */
export const QUIZZES: Tool[] = [
  {
    id: "chosung-quiz",
    name: "초등 어휘력 초성 퀴즈",
    description: "1~6학년 단계별 낱말을 초성으로 맞히는 열 문제 퀴즈입니다.",
    href: "/quiz/chosung/",
    live: true,
    image: "/images/tools/chosung-quiz-cover.png",
    thumb: "/images/tools/chosung-quiz-thumb.png",
    imageAlt: "초등 어휘력 초성 퀴즈 일러스트",
    theme: { accent: "#c026d3", soft: "#fdf4ff", text: "#a21caf", border: "#f5d0fe" },
    topicKeywords: ["어휘", "초성", "퀴즈", "낱말", "국어", "한글", "맞춤법"],
    relatedToolIds: ["spelling-quiz", "proverb-quiz"],
  },
  {
    id: "proverb-quiz",
    name: "속담 퀴즈",
    description: "빈칸 채우기부터 상황 속 속담 고르기까지, 세 단계 열 문제 퀴즈입니다.",
    href: "/quiz/proverb/",
    live: true,
    image: "/images/tools/proverb-quiz-cover.png",
    thumb: "/images/tools/proverb-quiz-thumb.png",
    imageAlt: "속담 퀴즈 일러스트",
    theme: { accent: "#c2410c", soft: "#fff7ed", text: "#9a3412", border: "#fed7aa" },
    topicKeywords: ["속담", "국어", "퀴즈"],
    relatedToolIds: ["idiom-quiz", "chosung-quiz"],
  },
  {
    id: "idiom-quiz",
    name: "사자성어 퀴즈",
    description: "일석이조부터 당랑거철까지, 이야기로 맞히는 세 단계 사자성어 퀴즈입니다.",
    href: "/quiz/idiom/",
    live: true,
    image: "/images/tools/idiom-quiz-cover.png",
    thumb: "/images/tools/idiom-quiz-thumb.png",
    imageAlt: "사자성어 퀴즈 일러스트",
    theme: { accent: "#4f46e5", soft: "#eef2ff", text: "#3730a3", border: "#c7d2fe" },
    topicKeywords: ["사자성어", "고사성어", "한자", "퀴즈"],
    relatedToolIds: ["proverb-quiz", "chosung-quiz"],
  },
  {
    id: "spelling-quiz",
    name: "헷갈리는 맞춤법 퀴즈",
    description: "되/돼, 안/않, 맞히다/맞추다처럼 헷갈리는 맞춤법을 세 단계로 연습합니다.",
    href: "/quiz/spelling/",
    live: true,
    image: "/images/tools/spelling-quiz-cover.png",
    thumb: "/images/tools/spelling-quiz-thumb.png",
    imageAlt: "헷갈리는 맞춤법 퀴즈 일러스트",
    theme: { accent: "#0e7490", soft: "#ecfeff", text: "#155e75", border: "#a5f3fc" },
    topicKeywords: ["맞춤법", "받아쓰기", "띄어쓰기", "국어"],
    relatedToolIds: ["chosung-quiz", "proverb-quiz"],
  },
  {
    id: "english-quiz",
    name: "초등 영단어 퀴즈",
    description: "그림 보고 고르는 첫 낱말부터 5~6학년 문장까지, 세 단계 영어 퀴즈입니다.",
    href: "/quiz/english/",
    live: true,
    image: "/images/tools/english-quiz-cover.png",
    thumb: "/images/tools/english-quiz-thumb.png",
    imageAlt: "초등 영단어 퀴즈 일러스트",
    theme: { accent: "#be185d", soft: "#fdf2f8", text: "#9d174d", border: "#fbcfe8" },
    topicKeywords: ["영어", "영단어", "파닉스"],
    relatedToolIds: ["nonsense-quiz", "chosung-quiz"],
  },
  {
    id: "mantis-quiz",
    name: "사마귀 과학 퀴즈",
    description: "낫 같은 앞다리, 알집, 겹눈, 연가시까지 사마귀 박사에 도전하는 과학 퀴즈입니다.",
    href: "/quiz/mantis/",
    live: true,
    image: "/images/tools/mantis-quiz-cover.png",
    thumb: "/images/tools/mantis-quiz-thumb.png",
    imageAlt: "사마귀 과학 퀴즈 일러스트",
    theme: { accent: "#3f7d1c", soft: "#f1f9e8", text: "#365f14", border: "#c5e5a5" },
    topicKeywords: ["사마귀", "곤충", "과학"],
    relatedToolIds: ["nonsense-quiz", "chosung-quiz"],
  },
  {
    id: "nonsense-quiz",
    name: "넌센스 퀴즈",
    description: "물고기의 반대말은? 가족과 함께 웃으며 푸는 세 단계 말장난 퀴즈입니다.",
    href: "/quiz/nonsense/",
    live: true,
    image: "/images/tools/nonsense-quiz-cover.png",
    thumb: "/images/tools/nonsense-quiz-thumb.png",
    imageAlt: "넌센스 퀴즈 일러스트",
    theme: { accent: "#7c3aed", soft: "#f5f3ff", text: "#6d28d9", border: "#ddd6fe" },
    topicKeywords: ["넌센스", "난센스", "수수께끼", "말장난", "퀴즈"],
    relatedToolIds: ["chosung-quiz", "english-quiz"],
  },
  {
    id: "world-quiz",
    name: "세계 나라·수도 퀴즈",
    description: "일본의 도쿄부터 호주의 캔버라까지, 국기를 보고 수도를 맞히는 세 단계 퀴즈입니다.",
    href: "/quiz/world/",
    live: true,
    image: "/images/tools/world-quiz-cover.png",
    thumb: "/images/tools/world-quiz-thumb.png",
    imageAlt: "세계 나라·수도 퀴즈 일러스트",
    theme: { accent: "#0369a1", soft: "#f0f9ff", text: "#075985", border: "#bae6fd" },
    topicKeywords: ["세계", "나라", "수도", "지리", "국기", "퀴즈"],
    relatedToolIds: ["pokemon-quiz", "chosung-quiz"],
  },
  {
    id: "pokemon-quiz",
    name: "포켓몬 퀴즈",
    description: "피카츄의 타입부터 물·불꽃 상성, 관동·성도 지방까지 맞히는 세 단계 퀴즈입니다.",
    href: "/quiz/pokemon/",
    live: true,
    image: "/images/tools/pokemon-quiz-cover.png",
    thumb: "/images/tools/pokemon-quiz-thumb.png",
    imageAlt: "포켓몬 퀴즈 일러스트",
    theme: { accent: "#ca8a04", soft: "#fefce8", text: "#a16207", border: "#fde047" },
    topicKeywords: ["포켓몬", "피카츄", "타입", "진화", "퀴즈"],
    relatedToolIds: ["world-quiz", "nonsense-quiz"],
  },
];

/** 홈 목록 순서: 시간표, 닌텐도, 입학, 예방접종, 체험학습. 타로는 /tools/에만 둔다. */
export const HOME_TOOL_IDS = [
  "timetable",
  "kidgame",
  "chodeung-iphak",
  "yebangjeopjong",
  "fieldtrip",
] as const;

export const HOME_TOOLS = HOME_TOOL_IDS.map((id) => getTool(id)!);

/** 캐러셀은 기존 네 개만 유지한다. */
export const FEATURED_TOOLS = HOME_TOOLS.filter((tool) => tool.id !== "timetable");

export const FEATURED_TOOL = FEATURED_TOOLS[0] ?? HOME_TOOLS[0];

/** 툴과 퀴즈를 함께 찾는다. 관련 링크는 둘을 섞어 고를 수 있다. */
/** 도구·퀴즈 표지(960×540)를 링크 미리보기 이미지로 쓴다. */
export function toolOgImage(id: string) {
  const tool = getTool(id);
  return tool?.image ? { url: tool.image, width: 960, height: 540, alt: tool.imageAlt } : undefined;
}

export function getTool(id: string) {
  return TOOLS.find((tool) => tool.id === id) ?? QUIZZES.find((quiz) => quiz.id === id);
}

export function getQuiz(id: string) {
  return QUIZZES.find((quiz) => quiz.id === id);
}

/** 퀴즈 화면에서는 제목 아래 한 줄 설명을 보여 주지 않는다. 설명 문구는 메타·관련 데이터에만 남긴다. */
export function isQuiz(tool: Pick<Tool, "id">) {
  return QUIZZES.some((quiz) => quiz.id === tool.id);
}

export function isExternalTool(tool: Tool) {
  return Boolean(tool.external && tool.href);
}

/** 버튼·출처처럼 ‘|’가 어색한 자리에서는 붙여 쓴 이름을 쓴다. */
export function toolActionName(tool: Pick<Tool, "id" | "name">) {
  return tool.id === "timetable" ? "마이멜로 초등 시간표" : tool.name;
}
