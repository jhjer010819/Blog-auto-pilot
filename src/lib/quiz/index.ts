import { ENGLISH_QUIZ } from "./english";
import { IDIOM_QUIZ } from "./idiom";
import { MANTIS_QUIZ } from "./mantis";
import { NONSENSE_QUIZ } from "./nonsense";
import { PROVERB_QUIZ } from "./proverb";
import { SPELLING_QUIZ } from "./spelling";
import { POKEMON_QUIZ } from "./pokemon";
import { WORLD_QUIZ } from "./world";
import { LEVEL_IDS, LEVEL_META, type ChoiceQuizDef, type LevelId } from "./types";

/** 고르는 문제 방식의 퀴즈. 초성 퀴즈(직접 쓰는 방식, 6학년 단계)는 따로 둔다. */
export const CHOICE_QUIZZES: ChoiceQuizDef[] = [PROVERB_QUIZ, IDIOM_QUIZ, SPELLING_QUIZ, ENGLISH_QUIZ, MANTIS_QUIZ, NONSENSE_QUIZ, WORLD_QUIZ, POKEMON_QUIZ];

export function getChoiceQuiz(slug: string) {
  return CHOICE_QUIZZES.find((quiz) => quiz.slug === slug);
}

export function getChoiceQuizByToolId(toolId: string) {
  return CHOICE_QUIZZES.find((quiz) => quiz.toolId === toolId);
}

export function quizHubPath(quiz: ChoiceQuizDef) {
  return `/quiz/${quiz.slug}/`;
}

/** 설명 글을 안내 페이지로 옮기고 단계 페이지에는 퀴즈만 두는 퀴즈. 하나씩 켜 나간다. */
export const SIMPLE_QUIZ_SLUGS: readonly string[] = ["english", "nonsense"];

export function isSimpleQuiz(quiz: ChoiceQuizDef) {
  return SIMPLE_QUIZ_SLUGS.includes(quiz.slug);
}

export function quizGuidePath(quiz: ChoiceQuizDef) {
  return `/quiz/${quiz.slug}/guide/`;
}

export function levelPath(quiz: ChoiceQuizDef, level: LevelId) {
  return `/quiz/${quiz.slug}/${LEVEL_META[level].slug}/`;
}

export function levelFromSlug(slug: string): LevelId | undefined {
  return LEVEL_IDS.find((level) => LEVEL_META[level].slug === slug);
}

/** 페이지 제목: "속담 퀴즈 초급 (초등 1~2학년)" — 레이아웃이 " · 마이멜로"를 붙인다. */
export function levelTitle(quiz: ChoiceQuizDef, level: LevelId) {
  const meta = LEVEL_META[level];
  if (quiz.hideGradeLabels) return `${quiz.name} ${meta.label}`;
  return `${quiz.name} ${meta.label} (${meta.grades})`;
}

export function neighborLevels(level: LevelId) {
  const index = LEVEL_IDS.indexOf(level);
  return { prev: LEVEL_IDS[index - 1], next: LEVEL_IDS[index + 1] };
}

export { LEVEL_IDS, LEVEL_META };
export type { ChoiceQuizDef, LevelId };
