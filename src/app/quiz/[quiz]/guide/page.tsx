import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sampleItems } from "@/components/choice-quiz-parts";
import { LevelGuideSection } from "@/components/level-guide-section";
import { QUIZ_SECTION, Section, ToolShell } from "@/components/tool-shell";
import { pageUrl } from "@/lib/paths";
import { CHOICE_QUIZZES, getChoiceQuiz, LEVEL_IDS, LEVEL_META, levelPath, quizGuidePath, quizHubPath } from "@/lib/quiz";
import { QUIZ_GUIDES } from "@/lib/quiz/guides";
import { levelFaqs } from "@/lib/quiz/level-faqs";
import { toolOgImage } from "@/lib/tools";
import { pageOpenGraph, pageTwitter } from "@/lib/site";

export const dynamicParams = false;

/** 퀴즈 첫 화면에서 뺀 설명 글을 모아 둔 안내 페이지. */
export function generateStaticParams() {
  return CHOICE_QUIZZES.map((quiz) => ({ quiz: quiz.slug }));
}

type Props = { params: Promise<{ quiz: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quiz = getChoiceQuiz((await params).quiz);
  if (!quiz) return {};
  const title = `${quiz.name} 가이드 (부모님용)`;
  const description = `${quiz.name} 푸는 방법, 단계별 범위와 예시 문제, 자주 묻는 질문, 부모님 도움말을 한곳에 모았습니다.`;
  const canonical = pageUrl(quizGuidePath(quiz));
  const image = toolOgImage(quiz.toolId);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: pageOpenGraph({ title, description, url: canonical, image }),
    twitter: pageTwitter({ title, description, image }),
  };
}

export default async function ChoiceQuizGuidePage({ params }: Props) {
  const quiz = getChoiceQuiz((await params).quiz);
  if (!quiz) notFound();
  const { theme } = quiz;
  const linkClass = "font-semibold text-[#0b8ec8] underline-offset-2 hover:underline";
  const allFaqs = [...quiz.hubFaqs, ...LEVEL_IDS.flatMap((level) => levelFaqs(quiz, level))];

  return (
    <ToolShell
      name={`${quiz.name} 가이드`}
      description={`${quiz.name} 푸는 방법과 단계별 범위, 부모님 도움말입니다.`}
      path={quizGuidePath(quiz)}
      accent={theme.accent}
      kicker={`${quiz.emoji} ${quiz.subject} · 부모님용 안내`}
      faqs={quiz.hubFaqs}
      jsonLdFaqs={allFaqs}
      sources={quiz.sources.map((source) => ({ ...source, external: true }))}
      toolId={quiz.toolId}
      section={QUIZ_SECTION}
      parents={[{ name: quiz.name, path: quizHubPath(quiz) }]}
    >
      <Section title={`${quiz.name}는 이렇게 해요`}>
        {quiz.hubIntro.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>단계를 골라 시작 버튼을 누릅니다.</li>
          <li>문제를 읽고 알맞은 보기를 누르면 바로 정답과 풀이가 나옵니다.</li>
          <li>열 문제가 끝나면 점수와 문제별 풀이를 확인하고 다시 도전합니다.</li>
        </ol>
        <p>
          <Link href={quizHubPath(quiz)} className={linkClass}>
            {quiz.name} 풀러 가기 →
          </Link>
        </p>
      </Section>

      <Section title="단계별 문제 미리 보기">
        <div className="space-y-4">
          {LEVEL_IDS.map((level) => (
            <div key={level}>
              <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">
                <Link href={levelPath(quiz, level)} style={{ color: quiz.theme.text }}>
                  {quiz.levels[level].emoji} {LEVEL_META[level].label}
                  {quiz.hideGradeLabels ? "" : ` (${LEVEL_META[level].grades})`}
                </Link>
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
      </Section>

      {LEVEL_IDS.map((level) => {
        const meta = LEVEL_META[level];
        const data = quiz.levels[level];
        const title = quiz.hideGradeLabels ? `${data.emoji} ${meta.label}` : `${data.emoji} ${meta.label} (${meta.grades})`;
        return (
          <Section key={level} title={title}>
            {data.intro.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <LevelGuideSection
              guide={QUIZ_GUIDES[quiz.slug][level]}
              accent={theme.accent}
              soft={theme.soft}
              border={theme.border}
              text={theme.text}
            />
            <dl className="flex flex-col gap-4 pt-2">
              {levelFaqs(quiz, level).map((faq) => (
                <div key={faq.question}>
                  <dt className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">{faq.question}</dt>
                  <dd className="mt-1 text-[15px] leading-7 text-[#3f4754]">{faq.answer}</dd>
                </div>
              ))}
            </dl>
            <p>
              <Link href={levelPath(quiz, level)} className={linkClass}>
                {meta.label} 풀어 보기 →
              </Link>
            </p>
          </Section>
        );
      })}
    </ToolShell>
  );
}
