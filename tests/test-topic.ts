import { getPosts, type Post, type PostLink } from "../src/lib/posts";
import { getListedPosts, isListedPost, listedRelatedLinks, slugFromHref } from "../src/lib/topic";

let failed = 0;

function eq(actual: unknown, expected: unknown, label: string) {
  const left = JSON.stringify(actual);
  const right = JSON.stringify(expected);
  if (left !== right) {
    failed += 1;
    console.error(`FAIL ${label}\n  expected: ${right}\n  actual:   ${left}`);
  } else {
    console.log(`ok   ${label}`);
  }
}

function sample(
  overrides: Partial<Post> & Pick<Post, "title" | "category">,
): Post {
  return {
    slug: "sample",
    date: "2026-12-04",
    thumbnailAlt: "",
    html: "<p>본문</p>",
    description: "",
    links: [],
    ...overrides,
  };
}

eq(isListedPost(sample({ title: "초등학생 아들과 닌텐도 스위치, 보호자 설정부터 켜 두기", category: "IT" })), true, "스위치 글은 목록에 올린다");
eq(isListedPost(sample({ title: "육아휴직 급여 신청 자격 요건 총정리, 직장인 부모가 신청 전 꼭 확인할 3가지 조건", category: "정부혜택" })), true, "육아휴직 글은 목록에 올린다");
eq(isListedPost(sample({ title: "2026-2027절기 어린이 인플루엔자 무료 예방접종 대상과 기간, 2회 접종 안내", category: "건강" })), true, "어린이 인플루엔자 글은 목록에 올린다");
eq(isListedPost(sample({ title: "2027학년도 초등학교 취학통지서 발급 시기와 예비소집, 입학 연기 신청 방법", category: "교육" })), true, "취학통지서 글은 목록에 올린다");
eq(isListedPost(sample({ title: "초등 늘봄학교 신청 방법과 대상, 운영 시간·비용과 방학 중 이용", category: "교육" })), true, "늘봄학교 글은 목록에 올린다");
eq(isListedPost(sample({ title: "아이 있는 집에서 닌텐도 스위치 온라인 패밀리 플랜을 고르기 전에", category: "IT" })), true, "스위치 온라인 글은 목록에 올린다");

eq(isListedPost(sample({ title: "기후동행카드 환불 신청 방법 3단계", category: "정책·제도" })), false, "기후동행카드는 숨긴다");
eq(isListedPost(sample({ title: "신안산선 개통일정 총정리, 노선도·정차역·환승 주의사항 5가지", category: "생활정보" })), false, "신안산선은 숨긴다");
eq(isListedPost(sample({ title: "스타벅스 윈터 프리퀀시 예약 마감 시 07시 득템 족보", category: "생활정보" })), false, "스타벅스는 숨긴다");
eq(isListedPost(sample({ title: "사관학교 신체검사 불합격 기준과 입시 지원자 재검 대처법", category: "교육" })), false, "사관학교는 학교만으로 올리지 않는다");
eq(isListedPost(sample({ title: "Nginx 502 Bad Gateway 오류 원인과 해결 방법 5가지", category: "IT" })), false, "Nginx는 숨긴다");
eq(isListedPost(sample({ title: "전립선비대증 초기증상 체크리스트", category: "건강" })), false, "전립선 글은 숨긴다");
eq(isListedPost(sample({ title: "대학 등록금 분할납부 신청 자격 기준", category: "교육" })), false, "대학 등록금은 숨긴다");

eq(
  isListedPost(sample({ title: "연말정산 환급금 조회", category: "세금", listed: true })),
  true,
  "listed true면 키워드가 없어도 올린다",
);
eq(
  isListedPost(sample({ title: "초등 입학 준비", category: "교육", listed: false })),
  false,
  "listed false면 키워드가 있어도 숨긴다",
);
eq(
  isListedPost(sample({ title: "겨울철 실내 환기", category: "생활정보", tags: ["육아"] })),
  true,
  "tags의 키워드만으로도 올린다",
);

eq(slugFromHref("/blog/switch-bohoja-seoljeong/"), "switch-bohoja-seoljeong", "blog 경로에서 slug를 읽는다");
eq(slugFromHref("/posts/switch-bohoja-seoljeong/"), "switch-bohoja-seoljeong", "legacy posts 경로에서 slug를 읽는다");

const hidden: Post = sample({
  slug: "nginx-502-bad-gateway-oryu-wonin-haegyeol-bangbeop-5gaji",
  title: "Nginx 502 Bad Gateway 오류 원인과 해결 방법 5가지",
  category: "IT",
});
const shown: Post = sample({
  slug: "switch-bohoja-seoljeong",
  title: "초등학생 아들과 닌텐도 스위치, 보호자 설정부터 켜 두기",
  category: "IT",
});
const links: PostLink[] = [
  { title: hidden.title, href: `/blog/${hidden.slug}/`, tone: "default", external: false },
  { title: shown.title, href: `/blog/${shown.slug}/`, tone: "default", external: false },
  { title: "초등 시간표", href: "https://timetable.mymallow.cloud/", tone: "tool", external: true },
];
eq(
  listedRelatedLinks(links, [hidden, shown]).map((link) => link.href),
  [`/blog/${shown.slug}/`, "https://timetable.mymallow.cloud/"],
  "관련 글에서 주제 밖 글만 빼고 툴 링크는 남긴다",
);

const listed = getListedPosts();
const all = getPosts();
eq(all.length >= 29, true, "전체 글은 29편 이상이다");
eq(all.length, 30, "블로그 목록에 올릴 전체 글은 30편이다");
eq(
  listed.map((post) => post.slug).sort(),
  [
    "2026-2027jeolgi-eorini-inpeulluenza-muryo-yebangjeopjong-daesang-gigan-2hoe-jeopjong-annae",
    "2027hagnyeondo-chodeunghakgyo-chwihak-tongjiseo-balgeup-sigi-yebisojip-iphak-yeongi-sincheong-bangbeop",
    "ai-seumateupon-gwaijon-bumo-jagajindan",
    "chodeung-neulbom-hakgyo-sincheong-bangbeop-daesang-unyeong-sigan-biyong-banghak-jung-iyong",
    "nintendo-switch-online-paemilli-peullaen",
    "switch-bohoja-seoljeong",
    "yukahyujik-geubyeo-sincheong-jagyeok-yogeon",
  ],
  "홈 최신 글 후보는 초등·육아 7편이다",
);
eq(
  all.some((post) => post.slug === "nginx-502-bad-gateway-oryu-wonin-haegyeol-bangbeop-5gaji"),
  true,
  "숨긴 글도 getPosts에는 남아 있다",
);

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nall passed");
