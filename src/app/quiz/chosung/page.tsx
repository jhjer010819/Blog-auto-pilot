import type { Metadata } from "next";
import Link from "next/link";
import { sampleWords } from "@/components/chosung-parts";
import { GradePicker } from "@/components/chosung-parts";
import { QUIZ_SECTION, ToolShell } from "@/components/tool-shell";
import { chosungLetters } from "@/lib/chosung";
import { GRADE_INFO, HUB_FAQS } from "@/lib/chosung-info";
import { CHOSUNG_HUB_PATH, GRADES, gradePath } from "@/lib/chosung-words";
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
      kicker="어휘력 · 1~6학년"
      faqs={HUB_FAQS}
      sources={[
        {
          title: "국립국어원 표준국어대사전",
          href: "https://stdict.korean.go.kr/",
          external: true,
        },
        {
          title: "국립국어원 우리말샘",
          href: "https://opendict.korean.go.kr/",
          external: true,
        },
      ]}
      toolId={tool.id}
      section={QUIZ_SECTION}
      explanationTitle="초성 퀴즈는 이렇게 해요"
      exampleTitle="학년별 낱말 미리 보기"
      explanation={
        <>
          <p>
            초성 퀴즈는 낱말의 첫 자음만 보고 어떤 낱말인지 맞히는 놀이입니다. 예를 들어 <strong>ㅅㄱ</strong>과
            ‘빨갛고 둥근 모양에 아삭하고 달콤한 과일’이라는 뜻이 나오면 정답은 <strong>사과</strong>입니다. 초성만으로는
            여러 낱말이 가능하지만, 뜻풀이가 함께 있어서 정답이 하나로 좁혀집니다.
          </p>
          <p>
            이 퀴즈는 초등학교 1학년부터 6학년까지 학년마다 스물일곱 개에서 스물아홉 개의 낱말을 준비하고, 한 판에
            그중 열 개를 무작위로 보여 줍니다. 낱말과 뜻풀이는 표준국어대사전의 뜻을 바탕으로 손으로 골라 적었습니다.
            낮은 학년은 눈에 그려지는 쉬운 말로, 높은 학년은 사전 풀이에 가까운 말로 적어서 자연스럽게 난이도가
            올라갑니다.
          </p>
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>학년을 골라 시작 버튼을 누릅니다.</li>
            <li>초성과 뜻풀이를 보고 낱말을 입력창에 씁니다. 띄어쓰기는 보지 않아요.</li>
            <li>막히면 힌트로 글자를 하나씩 열거나, 정답 보기·넘어가기를 누릅니다.</li>
            <li>열 문제가 끝나면 점수와 낱말·뜻 목록을 확인하고 다시 도전합니다.</li>
          </ol>
          <p>
            어휘력은 한 번에 느는 것이 아니라 낱말을 만나고 뜻을 떠올려 보는 횟수만큼 자랍니다. 하루 한 판, 아이의
            학년 단계에서 시작해 보세요. 점수는 서버에 저장하지 않고 이 화면에서만 보여 줍니다.
          </p>
        </>
      }
      example={
        <div className="space-y-4">
          {GRADES.map((grade) => (
            <div key={grade}>
              <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">
                <Link href={gradePath(grade)} className="hover:text-[#a21caf]">
                  {grade}학년
                </Link>
                <span className="ml-2 text-[13px] font-semibold text-[#6b7280]">{GRADE_INFO[grade].tagline}</span>
              </h3>
              <p className="mt-1 text-[15px] leading-7">
                {sampleWords(grade, 3).map((entry, i) => (
                  <span key={entry.word}>
                    {i > 0 ? " · " : ""}
                    <span className="font-extrabold tracking-[0.1em] text-[#a21caf]">
                      {chosungLetters(entry.word).join("")}
                    </span>{" "}
                    {entry.word}
                  </span>
                ))}{" "}
                <Link href={gradePath(grade)} className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
                  {grade}학년 풀어 보기
                </Link>
              </p>
            </div>
          ))}
        </div>
      }
    >
      <GradePicker />
    </ToolShell>
  );
}
