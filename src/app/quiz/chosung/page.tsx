import type { Metadata } from "next";
import { GradePicker } from "@/components/chosung-parts";
import { QuizGuideLink, quizGuideLabel } from "@/components/quiz-guide-link";
import { QUIZ_SECTION, ToolShell } from "@/components/tool-shell";
import { CHOSUNG_GUIDE_PATH, CHOSUNG_HUB_PATH } from "@/lib/chosung-words";
import { pageUrl } from "@/lib/paths";
import { getQuiz, toolOgImage } from "@/lib/tools";
import { pageOpenGraph, pageTwitter } from "@/lib/site";

const tool = getQuiz("chosung-quiz")!;
const title = "초등 어휘력 초성 퀴즈 (1~6학년)";
const description =
  "1학년부터 6학년까지 여섯 단계로 나눈 초등 어휘력 초성 퀴즈입니다. ㅅㄱ 같은 초성과 뜻풀이를 보고 낱말을 맞히는 열 문제, 힌트와 결과 화면까지 무료로 풀 수 있어요.";
const path = CHOSUNG_HUB_PATH;
const canonical = pageUrl(path);

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: pageOpenGraph({ title, description, url: canonical, image: toolOgImage("chosung-quiz") }),
  twitter: pageTwitter({ title, description, image: toolOgImage("chosung-quiz") }),
};

export default function ChosungQuizHubPage() {
  return (
    <ToolShell
      name={tool.name}
      description="초성과 뜻풀이를 보고 낱말을 맞히며 어휘력을 체크해 보세요."
      path={path}
      accent={tool.theme.accent}
      faqs={[]}
      sources={[]}
      toolId={tool.id}
      section={QUIZ_SECTION}
      omitHeader
      hideRelatedPosts
      afterRelated={<QuizGuideLink href={CHOSUNG_GUIDE_PATH} label={quizGuideLabel("초성 퀴즈")} />}
    >
      <GradePicker title={tool.name} />
    </ToolShell>
  );
}
