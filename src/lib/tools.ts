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
    name: "초등 시간표",
    description: "아이 하루 시간표를 짜는 도구입니다.",
    href: "https://timetable.mymallow.cloud/",
    live: true,
    external: true,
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
    relatedToolIds: ["chodeung-iphak", "kidgame"],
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
export function getTool(id: string) {
  return TOOLS.find((tool) => tool.id === id) ?? QUIZZES.find((quiz) => quiz.id === id);
}

export function getQuiz(id: string) {
  return QUIZZES.find((quiz) => quiz.id === id);
}

export function isExternalTool(tool: Tool) {
  return Boolean(tool.external && tool.href);
}
