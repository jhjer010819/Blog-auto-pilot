import type { FaqItem } from "@/components/tool-shell";

export type LevelId = "beginner" | "intermediate" | "advanced";

export const LEVEL_IDS: LevelId[] = ["beginner", "intermediate", "advanced"];

/** 단계 이름과 학년 범위. 주소는 /quiz/<퀴즈>/<단계>/ 이다. */
export const LEVEL_META: Record<LevelId, { label: string; grades: string; slug: string; order: number }> = {
  beginner: { label: "초급", grades: "초등 1~2학년", slug: "beginner", order: 1 },
  intermediate: { label: "중급", grades: "초등 3~4학년", slug: "intermediate", order: 2 },
  advanced: { label: "고급", grades: "초등 5~6학년", slug: "advanced", order: 3 },
};

/** 고르는 문제 하나. options에는 정답이 들어 있지 않고, 화면에서 정답과 섞는다. */
export type ChoiceItem = {
  /** 묻는 말 */
  q: string;
  /** 크게 보여 줄 것(속담 빈칸, 그림 이모지, 영어 문장 등). 없으면 묻는 말만 보인다. */
  show?: string;
  answer: string;
  /** 오답 보기 */
  wrong: string[];
  /** 정답 풀이. 답을 고른 뒤와 결과 화면, 미리 보기의 정답 보기에서 보여 준다. */
  explain: string;
  /** 직접 쓰는 단계에서 정답으로 함께 받는 다른 표기(19만, 유에스비 등). */
  alt?: string[];
};

export type QuizTheme = {
  accent: string;
  soft: string;
  text: string;
  border: string;
  deep: string;
};

export type QuizLevel = {
  emoji: string;
  /** 한 줄 성격 */
  tagline: string;
  /** 단계 페이지 소개 문단 */
  intro: string[];
  /** 메타 설명 */
  description: string;
  /** 단계 페이지에만 있는 자주 묻는 질문 */
  faqs: FaqItem[];
  /** 기본 문제. 단계 페이지의 미리 보기와 소개에 쓴다. */
  items: ChoiceItem[];
  /** 풀 때만 섞여 나오는 추가 문제. 미리 보기에는 나오지 않아 페이지 내용은 그대로다. */
  moreItems?: ChoiceItem[];
  /** true면 보기 없이 답을 직접 쓴다(주관식). 한 번 틀리면 초성 힌트가 나온다. */
  typed?: boolean;
};

export type ChoiceQuizDef = {
  /** 주소 조각: /quiz/<slug>/ */
  slug: string;
  /** tools.ts QUIZZES의 id */
  toolId: string;
  /** 짧은 이름: "속담 퀴즈" */
  name: string;
  emoji: string;
  theme: QuizTheme;
  /** 단계 페이지 kicker 앞부분: "속담" */
  subject: string;
  hubTitle: string;
  hubDescription: string;
  hubLead: string;
  hubIntro: string[];
  /** 퀴즈만 남긴 허브 아래에 붙는 짧은 요약(2~3줄). 자세한 글은 안내 페이지에 있다. */
  hubSummary?: string[];
  hubFaqs: FaqItem[];
  /** 결과 화면 칭찬 문구 앞에 붙는 말: "속담 박사" */
  masterName: string;
  sources: { title: string; href: string }[];
  levels: Record<LevelId, QuizLevel>;
  /** true면 초급·중급·고급 옆에 학년 이름을 붙이지 않는다. */
  hideGradeLabels?: boolean;
};

/** 정답과 오답 보기를 함께 만드는 짧은 도우미. */
export function c(q: string, answer: string, wrong: string[], explain: string, show?: string): ChoiceItem {
  return show ? { q, show, answer, wrong, explain } : { q, answer, wrong, explain };
}

/** 한 판을 뽑는 전체 문제: 기본 문제와 추가 문제. */
export function levelPool(level: QuizLevel): ChoiceItem[] {
  return level.moreItems ? [...level.items, ...level.moreItems] : level.items;
}
