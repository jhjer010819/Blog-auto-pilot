import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelGuideSection } from "@/components/level-guide-section";
import { QUIZ_SECTION, Section, ToolShell } from "@/components/tool-shell";
import { pageUrl } from "@/lib/paths";
import { CHOICE_QUIZZES, getChoiceQuiz, isSimpleQuiz, LEVEL_IDS, LEVEL_META, levelPath, quizGuidePath, quizHubPath } from "@/lib/quiz";
import { QUIZ_GUIDES } from "@/lib/quiz/guides";
import { levelFaqs } from "@/lib/quiz/level-faqs";
import { toolOgImage } from "@/lib/tools";
import { pageOpenGraph, pageTwitter } from "@/lib/site";

export const dynamicParams = false;

/** 퀴즈 화면에서 뺀 설명 글을 모아 둔 안내 페이지. 퀴즈만 남긴(simple) 퀴즈에만 만든다. */
export function generateStaticParams() {
  return CHOICE_QUIZZES.filter(isSimpleQuiz).map((quiz) => ({ quiz: quiz.slug }));
}

type Props = { params: Promise<{ quiz: string }> };

function find(slug: string) {
  const quiz = getChoiceQuiz(slug);
  return quiz && isSimpleQuiz(quiz) ? quiz : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quiz = find((await params).quiz);
  if (!quiz) return {};
  const title = `${quiz.name} 안내: 단계별 범위와 부모님 도움말`;
  const description = `${quiz.name} 초급·중급·고급에서 다루는 범위, 대표 낱말, 단계별 차이와 부모님 도움말을 한곳에 모았습니다.`;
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
  const quiz = find((await params).quiz);
  if (!quiz) notFound();
  const { theme } = quiz;
  const linkClass = "font-semibold text-[#0b8ec8] underline-offset-2 hover:underline";

  return (
    <ToolShell
      name={`${quiz.name} 안내`}
      description={`단계마다 어떤 문제가 나오는지, 아이와 함께 풀 때 무엇을 보면 좋은지 정리했어요.`}
      path={quizGuidePath(quiz)}
      accent={theme.accent}
      kicker={`${quiz.emoji} ${quiz.subject} · 부모님용 안내`}
      faqs={quiz.hubFaqs}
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

      {LEVEL_IDS.map((level) => {
        const meta = LEVEL_META[level];
        const data = quiz.levels[level];
        return (
          <Section key={level} title={`${data.emoji} ${meta.label} (${meta.grades})`}>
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
