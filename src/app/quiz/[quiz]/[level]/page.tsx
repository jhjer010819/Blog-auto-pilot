import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChoiceQuiz } from "@/components/choice-quiz";
import { ChoiceLevelNav, ChoiceSamplePreview } from "@/components/choice-quiz-parts";
import { LevelGuideSection } from "@/components/level-guide-section";
import { QUIZ_SECTION, ToolShell, type FaqItem } from "@/components/tool-shell";
import { pageUrl } from "@/lib/paths";
import { QUIZ_GUIDES } from "@/lib/quiz/guides";
import { levelPool } from "@/lib/quiz/types";
import {
  CHOICE_QUIZZES,
  getChoiceQuiz,
  LEVEL_IDS,
  LEVEL_META,
  levelFromSlug,
  levelPath,
  levelTitle,
  neighborLevels,
  quizHubPath,
} from "@/lib/quiz";

export const dynamicParams = false;

export function generateStaticParams() {
  return CHOICE_QUIZZES.flatMap((quiz) => LEVEL_IDS.map((level) => ({ quiz: quiz.slug, level: LEVEL_META[level].slug })));
}

type Props = { params: Promise<{ quiz: string; level: string }> };

async function resolve(params: Props["params"]) {
  const { quiz: quizSlug, level: levelSlug } = await params;
  const quiz = getChoiceQuiz(quizSlug);
  const level = levelFromSlug(levelSlug);
  return quiz && level ? { quiz, level } : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return {};
  const { quiz, level } = found;
  const title = levelTitle(quiz, level);
  const description = quiz.levels[level].description;
  const canonical = pageUrl(levelPath(quiz, level));
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
  };
}

export default async function ChoiceQuizLevelPage({ params }: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  const { quiz, level } = found;
  const meta = LEVEL_META[level];
  const data = quiz.levels[level];
  const { prev, next } = neighborLevels(level);
  const optionCount = data.items[0].wrong.length + 1;

  const faqs: FaqItem[] = [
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
        ? `열 문제 중 여덟 개 이상을 맞혔다면 ${LEVEL_META[next].label}(${LEVEL_META[next].grades})에 도전해 볼 만합니다. 절반도 맞히기 어렵다면 ${prev ? `${LEVEL_META[prev].label}으로 돌아가 먼저 풀어 보세요.` : "결과 화면의 풀이를 함께 읽으며 한 번 더 풀어 보세요."}`
        : "틀린 문제의 풀이를 다시 읽고, 오늘 알게 된 것을 가족에게 퀴즈로 내 보세요. 직접 문제를 내 보면 훨씬 오래 기억에 남습니다. 다른 퀴즈에서 새로운 주제에 도전해 보는 것도 좋습니다.",
    },
  ];

  return (
    <ToolShell
      name={`${quiz.name} ${meta.label}`}
      description={data.tagline}
      path={levelPath(quiz, level)}
      accent={quiz.theme.accent}
      kicker={`${quiz.emoji} ${quiz.subject} · ${data.emoji} ${meta.grades}`}
      faqs={faqs}
      sources={[
        ...quiz.sources.map((source) => ({ ...source, external: true })),
        { title: `${quiz.name} (초급·중급·고급 전체)`, href: quizHubPath(quiz) },
      ]}
      toolId={quiz.toolId}
      section={QUIZ_SECTION}
      parents={[{ name: quiz.name, path: quizHubPath(quiz) }]}
      explanationTitle={`${meta.label}(${meta.grades}) 수준`}
      exampleTitle={`${meta.label} 문제 미리 보기`}
      explanation={
        <>
          {data.intro.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <LevelGuideSection
            guide={QUIZ_GUIDES[quiz.slug][level]}
            accent={quiz.theme.accent}
            soft={quiz.theme.soft}
            border={quiz.theme.border}
            text={quiz.theme.text}
          />
        </>
      }
      example={
        <>
          <p>실제 퀴즈에 나오는 문제 가운데 여섯 개예요. 답을 생각해 본 다음 ‘정답 보기’를 눌러 확인해 보세요.</p>
          <ChoiceSamplePreview quiz={quiz} level={level} />
          <ChoiceLevelNav quiz={quiz} level={level} />
        </>
      }
    >
      <ChoiceQuiz
        items={levelPool(data)}
        theme={quiz.theme}
        title={`${quiz.name} ${meta.label}`}
        levelLabel={`${meta.label} · ${meta.grades}`}
        levelEmoji={data.emoji}
        masterName={quiz.masterName}
        hubHref={quizHubPath(quiz)}
        hubLabel="다른 단계 고르기"
        nextLevel={
          next ? { href: levelPath(quiz, next), label: LEVEL_META[next].label, emoji: quiz.levels[next].emoji } : undefined
        }
      />
    </ToolShell>
  );
}
