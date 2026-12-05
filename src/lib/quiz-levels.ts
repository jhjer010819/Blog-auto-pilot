import { GRADE_THEME } from "./chosung-info";
import { GRADES, gradePath } from "./chosung-words";
import { getChoiceQuizByToolId, LEVEL_IDS, LEVEL_META, levelPath } from "./quiz";

export type QuizLevelLink = {
  label: string;
  href: string;
  emoji: string;
  soft: string;
  border: string;
  text: string;
};

/** 퀴즈 허브 카드에 보여 줄 단계(학년) 바로가기. */
export function quizLevels(quizId: string): QuizLevelLink[] {
  if (quizId === "chosung-quiz") {
    return GRADES.map((grade) => {
      const theme = GRADE_THEME[grade];
      return {
        label: `${grade}학년`,
        href: gradePath(grade),
        emoji: theme.emoji,
        soft: theme.soft,
        border: theme.border,
        text: theme.text,
      };
    });
  }
  const quiz = getChoiceQuizByToolId(quizId);
  if (!quiz) return [];
  return LEVEL_IDS.map((level) => ({
    label: LEVEL_META[level].label,
    href: levelPath(quiz, level),
    emoji: quiz.levels[level].emoji,
    soft: quiz.theme.soft,
    border: quiz.theme.border,
    text: quiz.theme.text,
  }));
}
