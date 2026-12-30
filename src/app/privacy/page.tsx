import Link from "next/link";
import { InfoPage, infoMetadata } from "@/components/info-page";

export const metadata = infoMetadata(
  "개인정보 처리방침",
  "마이멜로의 개인정보 처리방침입니다. 수집 항목, 쿠키, Google AdSense, 방문 분석, 제휴 링크를 적습니다.",
  "/privacy/",
);

export default function PrivacyPage() {
  return (
    <InfoPage kicker="개인정보" title="개인정보 처리방침" lede="시행일 2026년 11월 12일 · 개정일 2026년 12월 31일">
      <p>
        마이멜로(MyMallow, 이하 “운영자”)는 이 사이트(
        <a href="https://mymallow.cloud/">https://mymallow.cloud/</a>
        )를 운영하면서 이용자의 개인정보를 어떻게 다루는지 이 방침에 적습니다.
      </p>
      <h2>수집하는 정보</h2>
      <p>
        이 사이트에는 회원가입, 댓글, 뉴스레터, 문의 양식이 없습니다. 이용자가 이름, 이메일, 전화번호를
        입력하는 절차도 없습니다. 운영자는 그런 경로로 개인정보를 수집하지 않습니다.
      </p>
      <p>
        페이지를 열 때 브라우저와 호스팅 환경 사이에서 접속에 필요한 기술 정보(IP 주소, 브라우저 종류,
        요청 시각 등)가 전달될 수 있습니다. 이 사이트는 GitHub Pages로 게시됩니다. 그 과정에서 생기는
        접속 기록은 호스팅 제공자의 정책에 따릅니다.
      </p>
      <h2>쿠키와 Google AdSense</h2>
      <p>
        이 사이트는 Google AdSense 게시자 계정 <strong>ca-pub-5854572232694460</strong>과 연결되어
        있습니다. 각 페이지의 <strong>google-adsense-account</strong> 메타 태그와 사이트 루트의{" "}
        <a href="https://mymallow.cloud/ads.txt">ads.txt</a>가 그 계정을 알립니다.
      </p>
      <p>
        현재 목록과 글 화면에는 광고를 그리는 스크립트를 넣지 않습니다. 그래서 이 페이지들이 직접 광고
        쿠키를 저장하지는 않습니다. 광고가 게재되면 Google이 광고 제공, 측정, 맞춤 설정을 위해 쿠키를
        사용할 수 있습니다.
      </p>
      <p>
        Google을 포함한 제3자 광고 업체는 쿠키를 사용해, 이용자가 이 사이트나 다른 웹사이트를 방문한
        기록을 바탕으로 광고를 게재합니다. Google은 광고 쿠키를 사용해 이용자가 이 사이트와 인터넷의 다른
        사이트를 방문한 기록에 맞춰 Google과 파트너가 광고를 게재할 수 있게 합니다. 맞춤 광고는 아래 Google
        광고 설정에서 끌 수 있고, 제3자 업체의 맞춤 광고 쿠키는 aboutads.info에서 끌 수 있습니다.
      </p>
      <ul>
        <li>
          <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
            Google 광고 쿠키 안내
          </a>
        </li>
        <li>
          <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
            Google 광고 설정
          </a>
        </li>
        <li>
          <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
            제3자 업체 맞춤 광고 거부 (aboutads.info)
          </a>
        </li>
        <li>
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
            Google 파트너 사이트 데이터 사용 안내
          </a>
        </li>
      </ul>
      <h2>방문 분석</h2>
      <p>
        이 사이트는 방문 통계를 위해 Google Analytics(측정 ID G-318MMGWL1K)를 사용합니다. 페이지를 열면
        Google이 쿠키를 통해 방문 기록, 이용한 페이지, 대략적인 지역과 기기 정보를 처리할 수 있습니다.
        운영자는 이 정보로 회원 프로필을 만들지 않습니다. Google의 처리 방식은{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Google 개인정보처리방침
        </a>
        에서 확인할 수 있습니다.
      </p>
      <h2>제휴 링크</h2>
      <p>
        일부 페이지와 도구에는 쿠팡 파트너스 제휴 링크와 광고가 포함되어 있습니다. 초등 시간표의 결과
        화면과 저장 완료 창, 닌텐도 게임 추천처럼 쿠팡 상품 카드가 보이는 화면이 여기에 해당합니다.
        이용자가 그 링크를 통해 구매하면 운영자가 일정액의 수수료를 받을 수 있습니다. 수수료는 구매자의
        결제 금액에 더해지지 않습니다.
      </p>
      <p>
        상품을 누르면 쿠팡 사이트로 이동합니다. 이동한 뒤의 개인정보 처리는{" "}
        <a href="https://privacy.coupang.com/" target="_blank" rel="noopener noreferrer">
          쿠팡 개인정보처리방침
        </a>
        을 따르며, 쿠팡은 제휴 유입을 확인하기 위해 쿠키를 사용할 수 있습니다.
      </p>
      <p>
        운영자는 이용자의 개인정보나 이용자가 입력한 내용을 쿠팡에 보내지 않습니다. 초등 시간표처럼
        브라우저에서 계산하는 도구에서는, 입력한 원문이 브라우저 밖으로 나가지 않으며 쿠팡이나 운영자에게
        전달되지 않습니다. 보여 줄 상품 목록은 미리 받아 둔 자료를 사용합니다.
      </p>
      <p>
        제휴 상품 이미지는 쿠팡 서버에서 불러옵니다. 이미지를 표시하는 과정에서 브라우저가 쿠팡 서버에
        접속할 수 있습니다.
      </p>
      <h2>보관과 제3자 제공</h2>
      <p>
        운영자가 이용자에게서 직접 수집하는 개인정보가 없으므로, 운영자가 보관하거나 판매하는 개인정보도
        없습니다. 광고가 게재되는 시점부터는 위 Google AdSense 항목의 제3자 처리가 적용됩니다.
      </p>
      <h2>이용자의 선택</h2>
      <p>
        브라우저 설정에서 쿠키 저장을 거부하거나 이미 저장된 쿠키를 지울 수 있습니다. 쿠키를 끄면 광고나
        일부 외부 기능이 제한될 수 있습니다.
      </p>
      <h2>방침의 변경</h2>
      <p>이 방침이 바뀌면 이 페이지에 새 시행일을 적어 게시합니다.</p>
      <h2>운영자</h2>
      <p>
        운영 주체는{" "}
        <a href="https://mymallow.cloud/">마이멜로 (MyMallow)</a>
        입니다. 사이트 이용 조건은 <Link href="/terms/">이용약관</Link>에 적혀 있습니다.
      </p>
    </InfoPage>
  );
}
