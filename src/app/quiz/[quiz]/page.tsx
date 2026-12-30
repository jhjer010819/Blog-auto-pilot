import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChoiceLevelPicker } from "@/components/choice-quiz-parts";
import { QuizGuideLink, quizGuideLabel } from "@/components/quiz-guide-link";
import { QUIZ_SECTION, ToolShell } from "@/components/tool-shell";
import { pageUrl } from "@/lib/paths";
import { toolOgImage } from "@/lib/tools";
import { pageOpenGraph, pageTwitter } from "@/lib/site";
import { CHOICE_QUIZZES, getChoiceQuiz, quizGuidePath, quizHubPath } from "@/lib/quiz";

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

  return (
    <ToolShell
      name={quiz.name}
      description={quiz.hubLead}
      path={path}
      accent={quiz.theme.accent}
      faqs={[]}
      sources={[]}
      toolId={quiz.toolId}
      section={QUIZ_SECTION}
      omitHeader
      hideRelatedPosts
      afterRelated={<QuizGuideLink href={quizGuidePath(quiz)} label={quizGuideLabel(quiz.name)} />}
    >
      <ChoiceLevelPicker quiz={quiz} title={quiz.name} />
    </ToolShell>
  );
}
