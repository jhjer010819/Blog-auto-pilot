import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChosungQuiz } from "@/components/chosung-quiz";
import { LevelGuideSection } from "@/components/level-guide-section";
import { CHOSUNG_GUIDES } from "@/lib/chosung-guides";
import { GradeNav, SamplePreview } from "@/components/chosung-parts";
import { QUIZ_SECTION, ToolShell, type FaqItem } from "@/components/tool-shell";
import { GRADE_INFO, GRADE_THEME } from "@/lib/chosung-info";
import { CHOSUNG_HUB_PATH, GRADES, gradeFromSlug, gradePath, gradeSlug, WORDS_BY_GRADE } from "@/lib/chosung-words";
import { pageUrl } from "@/lib/paths";
import { getQuiz, toolOgImage } from "@/lib/tools";
import { pageOpenGraph, pageTwitter } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return GRADES.map((grade) => ({ grade: gradeSlug(grade) }));
}

type Props = { params: Promise<{ grade: string }> };

function gradeTitle(grade: number) {
  return `초등 ${grade}학년 초성 퀴즈 | 어휘력`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const grade = gradeFromSlug((await params).grade);
  if (!grade) return {};
  const title = gradeTitle(grade);
  const description = GRADE_INFO[grade].description;
  const canonical = pageUrl(gradePath(grade));
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: pageOpenGraph({ title, description, url: canonical, image: toolOgImage("chosung-quiz") }),
    twitter: pageTwitter({ title, description, image: toolOgImage("chosung-quiz") }),
  };
}

export default async function ChosungQuizGradePage({ params }: Props) {
  const grade = gradeFromSlug((await params).grade);
  if (!grade) notFound();

  const tool = getQuiz("chosung-quiz")!;
  const info = GRADE_INFO[grade];
  const faqs: FaqItem[] = [
    info.faq,
    {
      question: `${grade}학년 퀴즈는 한 판에 몇 문제인가요?`,
      answer: `열 문제입니다. ${grade}학년 낱말 ${WORDS_BY_GRADE[grade].length}개 가운데 열 개를 무작위로 뽑아 보여 주고, 다시 도전하면 다른 조합이 나옵니다. 힌트는 앞 글자부터 하나씩 열리고, 정답 보기나 넘어가기를 누르면 그 문제는 점수에 들어가지 않습니다.`,
    },
    {
      question: grade < 6 ? `${grade}학년을 다 맞히면 ${grade + 1}학년으로 넘어가도 되나요?` : "6학년까지 다 풀었다면 무엇을 하면 좋을까요?",
      answer:
        grade < 6
          ? `열 문제 중 여덟 개 이상을 힌트 없이 맞힌다면 ${grade + 1}학년에 도전해 볼 만합니다. 반대로 절반도 맞히기 어렵다면 ${grade > 1 ? `${grade - 1}학년 단계로 돌아가 먼저 풀어 보세요.` : "부모님과 함께 뜻을 읽으며 천천히 풀어 보세요."}`
          : "5학년 단계를 다시 풀면서 틀렸던 낱말의 뜻을 확인해 보세요. 6학년 낱말은 중학교 공부에서도 자주 쓰이니, 결과 화면의 뜻풀이를 읽고 비슷한 말이나 예문을 직접 만들어 보면 좋습니다.",
    },
  ];

  return (
    <ToolShell
      name={`초등 ${grade}학년 초성 퀴즈`}
      description={info.description}
      path={gradePath(grade)}
      accent={GRADE_THEME[grade].accent}
      kicker={`어휘력 · ${GRADE_THEME[grade].emoji} ${grade}학년`}
      faqs={faqs}
      sources={[
        { title: "국립국어원 표준국어대사전", href: "https://stdict.korean.go.kr/", external: true },
        { title: "초등 어휘력 초성 퀴즈 (1~6학년 전체)", href: CHOSUNG_HUB_PATH },
      ]}
      toolId={tool.id}
      section={QUIZ_SECTION}
      parents={[{ name: "초성 퀴즈", path: CHOSUNG_HUB_PATH }]}
      hideDescription
      explanationTitle={`${grade}학년 수준 낱말`}
      exampleTitle={`${grade}학년 문제 미리 보기`}
      explanation={
        <>
          {info.intro.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <LevelGuideSection
            guide={CHOSUNG_GUIDES[grade]}
            accent={GRADE_THEME[grade].accent}
            soft={GRADE_THEME[grade].soft}
            border={GRADE_THEME[grade].border}
            text={GRADE_THEME[grade].text}
          />
        </>
      }
      example={
        <>
          <p>
            초성과 뜻풀이를 보고 답을 떠올리는 방식이에요. 정답은 &lsquo;정답 보기&rsquo;를 눌러 확인할 수 있고, 실제
            퀴즈에는 이 낱말 외에도 더 많은 낱말이 섞여 나옵니다.
          </p>
          <SamplePreview grade={grade} />
          <GradeNav grade={grade} />
        </>
      }
    >
      <ChosungQuiz grade={grade} />
    </ToolShell>
  );
}
