import type { Metadata } from "next";
import { SchoolGradeCalculator } from "@/components/school-grade-calculator";
import { ToolShell, type FaqItem } from "@/components/tool-shell";
import { pageUrl } from "@/lib/paths";
import { TOOLS } from "@/lib/tools";

const tool = TOOLS.find((item) => item.id === "chodeung-iphak")!;
const title = tool.name;
const description =
  "아이 생년월일로 초등학교 입학 연도(취학 연도)와 지금 학년을 계산합니다. 「초·중등교육법」 제13조 기준이며, 취학통지·예비소집 시기도 안내합니다.";
const path = "/tools/chodeung-iphak/";
const canonical = pageUrl(path);

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical },
};

const faqs: FaqItem[] = [
  {
    question: "1월·2월생은 한 해 먼저 입학하나요?",
    answer:
      "아니요. 현행 「초·중등교육법」 제13조는 아이가 6세가 된 날이 속하는 해의 다음 해 3월 1일에 입학하도록 정하고 있고, 그 결과는 출생 연도(1월 1일부터 12월 31일)가 같으면 같은 해에 입학하는 것과 같습니다. 2019년 1월생과 2019년 12월생은 모두 2026년 3월 1일 입학이 원칙입니다. 예전에 쓰이던 ‘빠른 년생’처럼 1·2월생이 자동으로 한 해 일찍 들어가는 규정은 아닙니다.",
  },
  {
    question: "한 해 일찍 또는 늦게 갈 수는 없나요?",
    answer:
      "있습니다. 같은 법 제13조 제2항에 따라 1년 범위에서 조기입학 또는 입학연기를 신청할 수 있습니다. 「초·중등교육법 시행령」 제15조에 따르면, 조기입학은 아이가 5세가 되는 해의 10월 1일부터 12월 31일까지, 입학연기는 6세가 되는 해의 10월 1일부터 12월 31일까지 거주지 읍·면·동에 신청서를 제출합니다.",
  },
  {
    question: "학년은 어떻게 세나요?",
    answer:
      "학년도는 매년 3월 1일에 바뀝니다. 예를 들어 2026년 12월이나 2027년 2월도 2026학년도입니다. 원칙 입학 연도가 2026년이면 2026학년도에 초등학교 1학년, 2027학년도에 2학년입니다. 이 계산기는 오늘(한국 시간)을 기준으로 그 학년도를 적용합니다.",
  },
  {
    question: "취학통지서와 예비소집은 언제인가요?",
    answer:
      "취학통지는 입학하는 해의 전해 12월 20일까지 보호자에게 하도록 「초·중등교육법 시행령」 제17조에 정해져 있습니다. 예비소집 날짜는 법령에 하루로 고정되어 있지 않고, 학교와 취학통지서 안내를 따르면 됩니다.",
  },
];

export default function ChodeungIphakPage() {
  return (
    <ToolShell
      name={title}
      description={description}
      path={path}
      accent={tool.theme.accent}
      kicker="툴"
      faqs={faqs}
      sources={[
        {
          title: "국가법령정보센터 「초·중등교육법」 제13조(취학 의무)",
          href: "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1032860055",
          external: true,
        },
        {
          title: "국가법령정보센터 「초·중등교육법 시행령」 제15조(취학아동명부의 작성 등)",
          href: "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1032276453",
          external: true,
        },
        {
          title: "국가법령정보센터 「초·중등교육법 시행령」 제17조(취학의 통지 등)",
          href: "https://law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1023494997",
          external: true,
        },
      ]}
      related={[
        { title: "영유아·아이 예방접종 일정 계산기", href: "/tools/yebangjeopjong/" },
        {
          title: "2027학년도 초등학교 취학통지서 발급 시기와 예비소집, 입학 연기 신청 방법",
          href: "/blog/2027hagnyeondo-chodeunghakgyo-chwihak-tongjiseo-balgeup-sigi-yebisojip-iphak-yeongi-sincheong-bangbeop/",
        },
        {
          title: "초등 늘봄학교 신청 방법과 대상, 운영 시간·비용과 방학 중 이용",
          href: "/blog/chodeung-neulbom-hakgyo-sincheong-bangbeop-daesang-unyeong-sigan-biyong-banghak-jung-iyong/",
        },
        { title: "툴 모음", href: "/tools/" },
      ]}
      explanation={
        <>
          <p>
            아이의 생년월일을 넣으면, 원칙적인 초등학교 입학 연도(취학 연도)와 오늘 기준 학년을 계산합니다.
            법적 기준은 「초·중등교육법」 제13조 제1항입니다. 보호하는 자녀 또는 아동이{" "}
            <strong>6세가 된 날이 속하는 해의 다음 해 3월 1일</strong>에 초등학교에 입학시켜야 합니다.
          </p>
          <p>
            이 문장을 출생 연도로 풀어 쓰면, <strong>YYYY년 1월 1일부터 12월 31일생</strong>은{" "}
            <strong>YYYY+7년 3월 1일</strong>에 입학하는 것이 원칙입니다. 2019년생은 2026년 3월, 2020년생은
            2027년 3월입니다. 1월생이나 2월생도 같은 해 12월생과 입학 연도가 같습니다.
          </p>
          <p>
            같은 조 제2항에 따라 1년 일찍(조기입학) 또는 1년 늦게(입학연기) 가는 선택은 별도 신청으로
            가능합니다. 이 계산기의 기본 결과는 원칙 입학 연도이며, 선택 일정은 결과 아래에 참고로 보여 줍니다.
          </p>
        </>
      }
      example={
        <>
          <p>
            <strong>예시 1.</strong> 2019년 1월 15일생, 2026년 12월 4일 기준.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>만 6세가 되는 날: 2025년 1월 15일</li>
            <li>그 해의 다음 해 3월 1일: 2026년 3월 1일 입학</li>
            <li>2026년 12월 4일은 2026학년도이므로 초등학교 1학년</li>
            <li>1월생이어도 2019년 12월생과 입학 연도가 같습니다.</li>
            <li>조기입학을 원하면 2024년 10월 1일–12월 31일에 신청해 2025년 3월 입학을 선택할 수 있습니다.</li>
          </ul>
          <p>
            <strong>예시 2.</strong> 2020년 2월 29일생(윤년), 2026년 12월 4일 기준.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>원칙 입학: 2027년 3월 1일</li>
            <li>2026년 12월 4일 기준 아직 입학 전이며, 2027학년도에 1학년이 됩니다.</li>
            <li>2월생이라고 해서 2026년에 자동으로 입학하지는 않습니다.</li>
          </ul>
        </>
      }
    >
      <SchoolGradeCalculator />
    </ToolShell>
  );
}
