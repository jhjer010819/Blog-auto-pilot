import type { Metadata } from "next";
import { ToolShell, type FaqItem } from "@/components/tool-shell";
import { VaccinationCalculator } from "@/components/vaccination-calculator";
import { pageUrl } from "@/lib/paths";
import { TOOLS } from "@/lib/tools";

const tool = TOOLS.find((item) => item.id === "yebangjeopjong")!;
const title = tool.name;
const description =
  "아이 생년월일로 국가예방접종(NIP) 표준 시기를 날짜로 보여 줍니다. 질병관리청 표준 일정을 따르며, 결과는 예방접종도우미와 의사에게 확인하세요.";
const path = "/tools/yebangjeopjong/";
const canonical = pageUrl(path);

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical },
};

const faqs: FaqItem[] = [
  {
    question: "여기에 나온 날짜에 꼭 맞춰야 하나요?",
    answer:
      "아닙니다. 이 페이지는 질병관리청 「예방접종의 실시기준 및 방법」 [별표1]의 표준접종시기를 출생일에 대입한 참고 일정입니다. 실제 접종 날짜와 백신 종류, 따라잡기 일정은 예방접종도우미(nip.kdca.go.kr)와 담당 의사에게 확인해야 합니다.",
  },
  {
    question: "표준 시기가 이미 지났다면 처음부터 다시 맞아야 하나요?",
    answer:
      "일반적으로는 그렇지 않습니다. 표준 시기보다 늦어졌더라도 처음부터 다시 시작하지 않는 경우가 많습니다. 다음 일정은 반드시 의사와 상의하세요.",
  },
  {
    question: "로타바이러스와 일본뇌염 일정이 두 가지인 이유는 무엇인가요?",
    answer:
      "쓰는 백신 종류가 다르기 때문입니다. 로타바이러스는 사람-소 재배열 백신(3회)과 사람 로타바이러스 백신(2회)의 횟수가 다릅니다. 일본뇌염은 불활성화 백신과 약독화 생백신의 횟수와 간격이 다릅니다. 두 일정을 함께 따르지 말고, 병원에서 맞는 종류만 보면 됩니다.",
  },
  {
    question: "인플루엔자는 왜 정확한 날짜가 없나요?",
    answer:
      "인플루엔자는 생후 6개월부터 대상이 되지만, 접종일은 해마다 국가예방접종 사업 기간으로 공고됩니다. 이 계산기는 첫 대상 시작일만 보여 주고, 그해 사업 기간은 예방접종도우미에서 확인하도록 안내합니다.",
  },
];

export default function YebangjeopjongPage() {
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
          title: "질병관리청 예방접종도우미 (표준 일정 확인·출생일 검색)",
          href: "https://nip.kdca.go.kr/",
          external: true,
        },
        {
          title: "예방접종도우미 어린이 표준 예방접종 일정표",
          href: "https://nip.kdca.go.kr/irhp/infm/goVcntInfo.do?menuCd=115&menuLv=1",
          external: true,
        },
        {
          title: "질병관리청 「예방접종의 실시기준 및 방법」 일부개정 고시(제2026-1호) 안내",
          href: "https://kdca.go.kr/kdca/2858/subview.do?enc=Zm5jdDF8QEB8JTJGYmJzJTJGa2RjYSUyRjUxJTJGMzA5NjMxJTJGYXJ0Y2xWaWV3LmRvJTNG",
          external: true,
        },
      ]}
      related={[
        { title: "초등 입학·학년 계산기", href: "/tools/chodeung-iphak/" },
        {
          title: "2026-2027절기 어린이 인플루엔자 무료 예방접종 대상과 기간, 2회 접종 안내",
          href: "/blog/2026-2027jeolgi-eorini-inpeulluenza-muryo-yebangjeopjong-daesang-gigan-2hoe-jeopjong-annae/",
        },
        { title: "툴 모음", href: "/tools/" },
      ]}
      explanation={
        <>
          <p>
            아이의 생년월일을 넣으면, 질병관리청이 정한 국가예방접종(NIP) 표준접종시기를 날짜 또는 기간으로
            보여 줍니다. 기준은 「예방접종의 실시기준 및 방법」 [별표1] 국가예방접종 대상 및 표준접종시기와
            2026년 국가예방접종 지침의 일정입니다.
          </p>
          <p>
            여기서는 모든 영유아·어린이에게 해당하는 기본 일정만 넣었습니다. 고위험군·임시접종, 장티푸스,
            신증후군출혈열처럼 대상이 제한된 항목은 빼 두었습니다. 로타바이러스와 일본뇌염은 백신 종류에 따라
            일정이 달라서, 두 가지를 구분해 보여 줍니다.
          </p>
          <p>
            이 결과는 개인 접종 기록이 아닙니다. 반드시{" "}
            <a href="https://nip.kdca.go.kr/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0f766e] underline-offset-2 hover:underline">
              예방접종도우미(nip.kdca.go.kr)
            </a>
            와 담당 의사에게 확인하세요.
          </p>
        </>
      }
      example={
        <>
          <p>
            <strong>예시.</strong> 2024년 3월 1일생의 표준 시기(일부).
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>B형간염 1차: 2024년 3월 1일(출생 시), 2차: 2024년 4월 1일, 3차: 2024년 9월 1일</li>
            <li>결핵(BCG, 피내용): 2024년 3월 1일부터 4월 1일 이내</li>
            <li>DTaP·폴리오·Hib·폐렴구균 1차: 2024년 5월 1일, 2차: 2024년 7월 1일, 3차: 2024년 9월 1일</li>
            <li>MMR 1차·수두: 2025년 3월 1일부터 6월 1일</li>
            <li>DTaP 4차: 2025년 6월 1일부터 9월 1일</li>
            <li>인플루엔자: 2024년 9월 1일 이후, 그해 국가예방접종 사업 기간에 확인</li>
          </ul>
          <p>실제 접종일과 사용하는 백신은 병원 기록과 예방접종도우미가 우선입니다.</p>
        </>
      }
    >
      <VaccinationCalculator />
    </ToolShell>
  );
}
