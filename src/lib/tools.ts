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
  },
];

/** 홈 목록. 타로는 /tools/에만 둔다. */
export const HOME_TOOLS = TOOLS.filter((tool) => tool.live && tool.href && tool.id !== "taro");

/** 캐러셀은 기존 네 개만 유지한다. */
export const FEATURED_TOOLS = HOME_TOOLS.filter((tool) => tool.id !== "timetable");

export const FEATURED_TOOL = FEATURED_TOOLS[0] ?? HOME_TOOLS[0];

export function isExternalTool(tool: Tool) {
  return Boolean(tool.external && tool.href);
}
