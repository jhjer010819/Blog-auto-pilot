import { InfoPage, infoMetadata } from "@/components/info-page";

export const metadata = infoMetadata(
  "소개",
  "마이멜로는 영유아·초등 아이를 키우는 부모를 위한 실용적인 도구와 안내를 모은 공간입니다.",
  "/about/",
);

export default function AboutPage() {
  return (
    <InfoPage
      kicker="소개"
      title="마이멜로 소개"
      lede="영유아·초등 아이를 키우는 부모를 위한 실용적인 도구와 안내를 모았습니다."
    >
      <p>
        마이멜로는 어린아이와 초등학생을 키우는 부모가 바로 쓸 수 있는 도구와 생활 안내를
        한곳에 모아 운영합니다. 게임·서비스 기획을 오래 해 온 사람들이, 초등학생 아이를 키우며
        실제로 찾게 되는 정보를 바탕으로 사이트와 글을 만들고 있습니다.
      </p>
      <h2>무엇을 다루나요</h2>
      <p>
        생년월일로 입학 연도와 학년을 보는 초등 입학·학년 계산기, 영유아·아이 예방접종 일정
        계산기, 초등 시간표, 교외체험학습 문장 메이커, 닌텐도 게임 추천처럼 바로 쓰는 도구와
        함께, 학교·육아·아이 일상에 도움이 되는 안내 글을 제공합니다.
      </p>
      <h2>문의</h2>
      <p>
        의견이나 오류 제보는{" "}
        <a href="mailto:contact@mymallow.cloud">contact@mymallow.cloud</a>로 보내 주세요.
      </p>
    </InfoPage>
  );
}
