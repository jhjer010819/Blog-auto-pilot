import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChoiceQuiz } from "@/components/choice-quiz";
import { ChoiceLevelChips, ChoiceLevelNav, ChoiceSamplePreview } from "@/components/choice-quiz-parts";
import { LevelGuideSection } from "@/components/level-guide-section";
import { QUIZ_SECTION, ToolShell } from "@/components/tool-shell";
import { pageUrl } from "@/lib/paths";
import { QUIZ_GUIDES } from "@/lib/quiz/guides";
import { levelFaqs } from "@/lib/quiz/level-faqs";
import { levelPool } from "@/lib/quiz/types";
import { toolOgImage } from "@/lib/tools";
import { pageOpenGraph, pageTwitter } from "@/lib/site";
import {
  CHOICE_QUIZZES,
  getChoiceQuiz,
  isSimpleQuiz,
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
    openGraph: pageOpenGraph({ title, description, url: canonical, image: toolOgImage(quiz.toolId) }),
    twitter: pageTwitter({ title, description, image: toolOgImage(quiz.toolId) }),
  };
}

export default async function ChoiceQuizLevelPage({ params }: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  const { quiz, level } = found;
  const meta = LEVEL_META[level];
  const data = quiz.levels[level];
  const { next } = neighborLevels(level);
  const simple = isSimpleQuiz(quiz);
  const faqs = simple ? [] : levelFaqs(quiz, level);

  return (
    <ToolShell
      name={`${quiz.name} ${meta.label}`}
      description={data.tagline}
      path={levelPath(quiz, level)}
      accent={quiz.theme.accent}
      kicker={
        quiz.hideGradeLabels
          ? `${quiz.emoji} ${quiz.subject} · ${data.emoji} ${meta.label}`
          : `${quiz.emoji} ${quiz.subject} · ${data.emoji} ${meta.grades}`
      }
      faqs={faqs}
      sources={
        simple
          ? []
          : [
              ...quiz.sources.map((source) => ({ ...source, external: true })),
              { title: `${quiz.name} (초급·중급·고급 전체)`, href: quizHubPath(quiz) },
            ]
      }
      toolId={quiz.toolId}
      section={QUIZ_SECTION}
      parents={[{ name: quiz.name, path: quizHubPath(quiz) }]}
      hideHeader={simple}
      explanationTitle={quiz.hideGradeLabels ? `${meta.label} 수준` : `${meta.label}(${meta.grades}) 수준`}
      exampleTitle={`${meta.label} 문제 미리 보기`}
      explanation={
        simple ? undefined : (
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
        )
      }
      example={
        simple ? undefined : (
        <>
          <p>실제 퀴즈에 나오는 문제 가운데 여섯 개예요. 답을 생각해 본 다음 ‘정답 보기’를 눌러 확인해 보세요.</p>
          <ChoiceSamplePreview quiz={quiz} level={level} />
          <ChoiceLevelNav quiz={quiz} level={level} />
        </>
        )
      }
    >
      <ChoiceQuiz
        items={levelPool(data)}
        theme={quiz.theme}
        title={`${quiz.name} ${meta.label}`}
        levelLabel={quiz.hideGradeLabels ? meta.label : `${meta.label} · ${meta.grades}`}
        levelEmoji={data.emoji}
        masterName={quiz.masterName}
        hubHref={quizHubPath(quiz)}
        hubLabel="다른 단계 고르기"
        quizId={quiz.toolId}
        band={level}
        quick={simple}
        typed={Boolean(data.typed)}
        nextLevel={
          next ? { href: levelPath(quiz, next), label: LEVEL_META[next].label, emoji: quiz.levels[next].emoji } : undefined
        }
      />
      {simple ? <ChoiceLevelChips quiz={quiz} level={level} /> : null}
    </ToolShell>
  );
}
