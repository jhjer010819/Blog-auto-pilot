import { HOME_QUIZ_LIMIT, homeQuizzes, otherQuizzesFor, quizPlayHref } from "../src/lib/quiz-nav";
import { HOME_TOOLS, QUIZZES, TOOLS, getTool } from "../src/lib/tools";
import {
  RELATED_POST_MAX,
  buildRelatedCatalog,
  relatedItemsFor,
  relatedPostsFor,
  relatedToolsFor,
} from "../src/lib/related";
import { type Post } from "../src/lib/posts";
import { getListedPosts, isListedPost } from "../src/lib/topic";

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

eq(
  HOME_TOOLS.map((tool) => tool.id),
  ["timetable", "kidgame", "chodeung-iphak", "yebangjeopjong", "fieldtrip"],
  "홈 툴 순서는 시간표, 닌텐도, 입학, 예방접종, 체험학습이다",
);
eq(QUIZZES.map((quiz) => quiz.id), ["chosung-quiz", "proverb-quiz", "idiom-quiz", "spelling-quiz", "english-quiz", "mantis-quiz", "nonsense-quiz", "world-quiz", "pokemon-quiz"], "퀴즈 목록: 초성 + 고르는 퀴즈 여덟");
eq(QUIZZES.every((quiz) => !TOOLS.some((tool) => tool.id === quiz.id)), true, "퀴즈는 툴 목록에 섞이지 않는다");
for (const quiz of QUIZZES) {
  eq(quiz.relatedToolIds.every((id) => Boolean(getTool(id)) && id !== quiz.id), true, `${quiz.id}: 관련 링크 id가 모두 있다`);
  eq(
    quiz.relatedToolIds.every((id) => QUIZZES.some((other) => other.id === id)),
    true,
    `${quiz.id}: 관련 링크는 다른 퀴즈다`,
  );
  const others = otherQuizzesFor(quiz.id);
  eq(others.length, 3, `${quiz.id}: 다른 퀴즈 카드는 3개다`);
  eq(others.every((other) => other.id !== quiz.id), true, `${quiz.id}: 다른 퀴즈에 자기 자신은 없다`);
}
eq(homeQuizzes().length, Math.min(HOME_QUIZ_LIMIT, QUIZZES.length), "홈 퀴즈는 최대 6개다");
eq(quizPlayHref(getTool("idiom-quiz")!, "beginner"), "/quiz/idiom/beginner/", "초급 결과의 다른 퀴즈는 같은 초급으로 간다");
eq(quizPlayHref(getTool("chosung-quiz")!, "intermediate"), "/quiz/chosung/grade-3/", "중급 결과의 초성 퀴즈는 3학년으로 간다");
eq(quizPlayHref(getTool("proverb-quiz")!, 1), "/quiz/proverb/beginner/", "1학년 초성 결과의 속담 퀴즈는 초급으로 간다");
eq(quizPlayHref(getTool("pokemon-quiz")!, "beginner"), "/quiz/pokemon/beginner/", "초급 결과의 포켓몬 퀴즈는 같은 초급으로 간다");
eq(otherQuizzesFor("pokemon-quiz").map((quiz) => quiz.id).slice(0, 2), ["world-quiz", "nonsense-quiz"], "포켓몬 결과의 다른 퀴즈는 관련 퀴즈부터 고른다");
eq(otherQuizzesFor("world-quiz").some((quiz) => quiz.id === "pokemon-quiz"), true, "세계 퀴즈 결과의 다른 퀴즈에 포켓몬이 나온다");
eq(relatedToolsFor(getTool("pokemon-quiz")!).map((tool) => tool.id), ["world-quiz", "nonsense-quiz"], "포켓몬 관련 링크는 세계·넌센스 퀴즈다");
eq(relatedToolsFor(getTool("world-quiz")!).map((tool) => tool.id), ["pokemon-quiz", "chosung-quiz"], "세계 퀴즈 관련 링크에 포켓몬이 있다");
eq(TOOLS.some((tool) => tool.id === "chosung-quiz"), false, "초성 퀴즈는 툴 목록에서 빠졌다");
eq(getTool("chosung-quiz")?.href, "/quiz/chosung/", "초성 퀴즈 주소는 /quiz/chosung/ 이다");

const vaccination = getTool("yebangjeopjong")!;
eq(
  relatedToolsFor(vaccination).map((tool) => tool.id),
  ["chodeung-iphak", "chosung-quiz"],
  "예방접종 관련 툴은 입학과 초성 퀴즈다",
);

const school = getTool("chodeung-iphak")!;
eq(
  relatedToolsFor(school).map((tool) => tool.id),
  ["chosung-quiz", "yebangjeopjong"],
  "입학 관련 툴은 초성 퀴즈와 예방접종이다",
);

const listed = getListedPosts();
const vaxPosts = relatedPostsFor(vaccination, listed);
eq(vaxPosts.length, RELATED_POST_MAX, "예방접종 관련 글은 4편이다");
eq(
  vaxPosts[0].slug,
  "2026-2027jeolgi-eorini-inpeulluenza-muryo-yebangjeopjong-daesang-gigan-2hoe-jeopjong-annae",
  "예방접종 첫 글은 인플루엔자 접종 안내이다",
);
eq(
  vaxPosts[1].slug,
  "2027hagnyeondo-chodeunghakgyo-chwihak-tongjiseo-balgeup-sigi-yebisojip-iphak-yeongi-sincheong-bangbeop",
  "예방접종 둘째 글은 취학통지서이다",
);
eq(
  new Set(vaxPosts.map((post) => post.slug)).size,
  RELATED_POST_MAX,
  "모자란 자리를 채워도 같은 글이 겹치지 않는다",
);
eq(
  vaxPosts.slice(2).every((post, index, rest) => index === 0 || rest[index - 1].date >= post.date),
  true,
  "채운 글은 최신순이다",
);

const schoolPosts = relatedPostsFor(school, listed);
eq(
  schoolPosts.slice(0, 2).map((post) => post.slug),
  [
    "2027hagnyeondo-chodeunghakgyo-chwihak-tongjiseo-balgeup-sigi-yebisojip-iphak-yeongi-sincheong-bangbeop",
    "chodeung-neulbom-hakgyo-sincheong-bangbeop-daesang-unyeong-sigan-biyong-banghak-jung-iyong",
  ],
  "입학 관련 글은 취학통지서와 늘봄학교가 먼저다",
);
eq(schoolPosts.length, 4, "입학 관련 글도 4편이다");

function sample(overrides: Partial<Post> & Pick<Post, "slug" | "title" | "date">): Post {
  return {
    category: "교육",
    thumbnailAlt: "",
    html: "<p>본문</p>",
    description: "",
    links: [],
    ...overrides,
  };
}

const fallbackOnly = relatedPostsFor(getTool("taro")!, [
  sample({ slug: "a-new", title: "초등학생 숙제 도와주기", date: "2026-12-04" }),
  sample({ slug: "b-old", title: "아이 간식 준비", date: "2026-11-01" }),
  sample({ slug: "c-mid", title: "육아 일기", date: "2026-11-15" }),
]);
eq(
  fallbackOnly.map((post) => post.slug),
  ["a-new", "c-mid", "b-old"],
  "키워드가 하나도 안 맞으면 최신 목록 글 순으로 채운다",
);

const catalog = buildRelatedCatalog();
const vax = catalog.tools.yebangjeopjong;
eq(vax.relatedTools.map((item) => item.title), ["초등 입학·학년 계산기", "초등 어휘력 초성 퀴즈"], "catalog 예방접종 툴 제목");
eq(vax.relatedTools[0].url, "https://mymallow.cloud/tools/chodeung-iphak/", "내부 툴 주소는 절대 경로다");
eq(vax.relatedTools[1].url, "https://mymallow.cloud/quiz/chosung/", "초성 퀴즈도 새 절대 경로다");
eq(vax.relatedTools[0].thumb, "https://mymallow.cloud/images/tools/chodeung-iphak-thumb.png", "툴 썸네일은 절대 경로다");
eq(Boolean(catalog.tools["chosung-quiz"]), true, "related.json에 초성 퀴즈 항목이 남아 있다");
eq(catalog.tools["chosung-quiz"].url, "https://mymallow.cloud/quiz/chosung/", "related.json 초성 퀴즈 주소는 새 주소다");
eq(Boolean(vax.relatedPosts[0].url.startsWith("https://mymallow.cloud/blog/")), true, "글 주소는 블로그 절대 경로다");
eq(relatedItemsFor("yebangjeopjong").posts.length, 4, "relatedItemsFor도 같은 글을 고른다");
eq(listed.every(isListedPost), true, "테스트에 쓴 목록 글은 모두 주제 글이다");

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nall passed");
