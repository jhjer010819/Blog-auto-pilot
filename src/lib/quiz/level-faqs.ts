import type { FaqItem } from "@/components/tool-shell";
import { LEVEL_META, levelPool, type ChoiceQuizDef, type LevelId } from "@/lib/quiz/types";
import { neighborLevels } from "@/lib/quiz";

/** 단계마다 붙는 자주 묻는 질문: 단계 고유 질문 + 한 판 문제 수 + 다음 단계 안내. */
export function levelFaqs(quiz: ChoiceQuizDef, level: LevelId): FaqItem[] {
  const meta = LEVEL_META[level];
  const data = quiz.levels[level];
  const { prev, next } = neighborLevels(level);
  const optionCount = data.items[0].wrong.length + 1;
  return [
    ...data.faqs,
    {
      question: `${quiz.name} ${meta.label}은 한 판에 몇 문제인가요?`,
      answer: `열 문제입니다. ${meta.label} 문제 ${levelPool(data).length}개 가운데 열 개를 무작위로 뽑고, 보기 ${optionCount}개의 순서도 매번 섞습니다. 다시 도전하면 다른 문제 조합이 나옵니다.`,
    },
    {
      question: next
        ? `${meta.label}을 다 맞히면 ${LEVEL_META[next].label}으로 넘어가도 되나요?`
        : `${meta.label}까지 다 풀었다면 무엇을 하면 좋을까요?`,
      answer: next
        ? `열 문제 중 여덟 개 이상을 맞혔다면 ${LEVEL_META[next].label}${quiz.hideGradeLabels ? "" : `(${LEVEL_META[next].grades})`}에 도전해 볼 만합니다. 절반도 맞히기 어렵다면 ${prev ? `${LEVEL_META[prev].label}으로 돌아가 먼저 풀어 보세요.` : "결과 화면의 풀이를 함께 읽으며 한 번 더 풀어 보세요."}`
        : "틀린 문제의 풀이를 다시 읽고, 오늘 알게 된 것을 가족에게 퀴즈로 내 보세요. 직접 문제를 내 보면 훨씬 오래 기억에 남습니다. 다른 퀴즈에서 새로운 주제에 도전해 보는 것도 좋습니다.",
    },
  ];
}
