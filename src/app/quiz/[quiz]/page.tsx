import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChoiceLevelPicker, ChoiceQuizSummary, sampleItems } from "@/components/choice-quiz-parts";
import { QUIZ_SECTION, ToolShell } from "@/components/tool-shell";
import { pageUrl } from "@/lib/paths";
import { toolOgImage } from "@/lib/tools";
import { pageOpenGraph, pageTwitter } from "@/lib/site";
import {
  CHOICE_QUIZZES,
  getChoiceQuiz,
  isSimpleQuiz,
  LEVEL_IDS,
  LEVEL_META,
  levelPath,
  quizHubPath,
} from "@/lib/quiz";

export const dynamicParams = false;

export function generateStaticParams() {
  return CHOICE_QUIZZES.map((quiz) => ({ quiz: quiz.slug }));
}

type Props = { params: Promise<{ quiz: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quiz = getChoiceQuiz((await params).quiz);
  if (!quiz) return {};
  const canonical = pageUrl(quizHubPath(quiz));
  return {
    title: quiz.hubTitle,
    description: quiz.hubDescription,
    alternates: { canonical },
    openGraph: pageOpenGraph({ title: quiz.hubTitle, description: quiz.hubDescription, url: canonical, image: toolOgImage(quiz.toolId) }),
    twitter: pageTwitter({ title: quiz.hubTitle, description: quiz.hubDescription, image: toolOgImage(quiz.toolId) }),
  };
}

export default async function ChoiceQuizHubPage({ params }: Props) {
  const quiz = getChoiceQuiz((await params).quiz);
  if (!quiz) notFound();
  const path = quizHubPath(quiz);
  const simple = isSimpleQuiz(quiz);

  return (
    <ToolShell
      name={quiz.name}
      description={quiz.hubLead}
      path={path}
      accent={quiz.theme.accent}
      kicker={`${quiz.emoji} ${quiz.subject} · 초급 · 중급 · 고급`}
      faqs={simple ? [] : quiz.hubFaqs}
      sources={simple ? [] : quiz.sources.map((source) => ({ ...source, external: true }))}
      toolId={quiz.toolId}
      section={QUIZ_SECTION}
      hideHeader={simple}
      explanationTitle={`${quiz.name}는 이렇게 해요`}
      exampleTitle="단계별 문제 미리 보기"
      explanation={
        simple ? undefined : (
        <>
          {quiz.hubIntro.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>단계를 골라 시작 버튼을 누릅니다.</li>
            <li>문제를 읽고 알맞은 보기를 누르면 바로 정답과 풀이가 나옵니다.</li>
            <li>열 문제가 끝나면 점수와 문제별 풀이를 확인하고 다시 도전합니다.</li>
          </ol>
        </>
        )
      }
      example={
        simple ? undefined : (
        <div className="space-y-4">
          {LEVEL_IDS.map((level) => (
            <div key={level}>
              <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">
                <Link href={levelPath(quiz, level)} style={{ color: quiz.theme.text }}>
                  {quiz.levels[level].emoji} {LEVEL_META[level].label} ({LEVEL_META[level].grades})
                </Link>
                <span className="ml-2 text-[13px] font-semibold text-[#6b7280]">{quiz.levels[level].tagline}</span>
              </h3>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[15px] leading-7">
                {sampleItems(quiz.levels[level].items, 2).map((item) => (
                  <li key={item.q + (item.show ?? "") + item.answer}>
                    {item.show ? `${item.show} ` : `${item.q} `}
                    <span className="text-[#6b7280]">→ {item.answer}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={levelPath(quiz, level)}
                className="text-[14px] font-semibold text-[#0b8ec8] underline-offset-2 hover:underline"
              >
                {LEVEL_META[level].label} 풀어 보기
              </Link>
            </div>
          ))}
        </div>
        )
      }
    >
      <ChoiceLevelPicker quiz={quiz} simple={simple} />
      {simple ? <ChoiceQuizSummary quiz={quiz} /> : null}
    </ToolShell>
  );
}
