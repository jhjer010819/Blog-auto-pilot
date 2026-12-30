import { gradePath, type Grade } from "./chosung-words";
import { getChoiceQuizByToolId, levelPath } from "./quiz";
import type { LevelId } from "./quiz/types";
import { getQuiz, QUIZZES, type Tool } from "./tools";

/** 결과 화면에서 같은 학년대로 다른 퀴즈를 열 때 쓰는 단계. */
export type QuizBand = LevelId | Grade;

const GENERIC_KEYWORDS = new Set(["퀴즈"]);

export const OTHER_QUIZ_LIMIT = 3;
export const HOME_QUIZ_LIMIT = 6;

function isQuiz(tool: Tool | undefined): tool is Tool {
  return Boolean(tool && QUIZZES.some((quiz) => quiz.id === tool.id));
}

function bandLevel(band: QuizBand): LevelId {
  if (band === "beginner" || band === "intermediate" || band === "advanced") return band;
  if (band <= 2) return "beginner";
  if (band <= 4) return "intermediate";
  return "advanced";
}

function bandGrade(band: QuizBand): Grade {
  if (typeof band === "number") return band;
  if (band === "beginner") return 1;
  if (band === "intermediate") return 3;
  return 5;
}

/** 다른 퀴즈를 지금 학년대에 맞춰 연다. 초성은 학년, 고르는 퀴즈는 초급·중급·고급. */
export function quizPlayHref(quiz: Tool, band: QuizBand) {
  if (quiz.id === "chosung-quiz") return gradePath(bandGrade(band));
  const choice = getChoiceQuizByToolId(quiz.id);
  if (!choice) return quiz.href ?? "/quiz/";
  return levelPath(choice, bandLevel(band));
}

/**
 * 결과 화면 ‘다른 퀴즈’ 카드. relatedToolIds의 퀴즈를 먼저 쓰고,
 * 모자라면 같은 주제 키워드, 그다음 목록 순으로 채운다.
 */
export function otherQuizzesFor(quizId: string, limit = OTHER_QUIZ_LIMIT): Tool[] {
  const current = getQuiz(quizId);
  const picked: Tool[] = [];
  const seen = new Set<string>([quizId]);

  const take = (tool: Tool | undefined) => {
    if (!isQuiz(tool) || seen.has(tool.id) || picked.length >= limit) return;
    seen.add(tool.id);
    picked.push(tool);
  };

  for (const id of current?.relatedToolIds ?? []) take(getQuiz(id));

  if (current) {
    const keys = current.topicKeywords.filter((keyword) => !GENERIC_KEYWORDS.has(keyword));
    for (const quiz of QUIZZES) {
      if (quiz.topicKeywords.some((keyword) => keys.includes(keyword))) take(quiz);
    }
  }

  for (const quiz of QUIZZES) take(quiz);
  return picked;
}

export function homeQuizzes(limit = HOME_QUIZ_LIMIT) {
  return QUIZZES.slice(0, limit);
}
