import fs from "fs";
import path from "path";
import { getPosts } from "../src/lib/posts";
import { getIndexablePosts, isIndexablePost, isListedPost } from "../src/lib/topic";
import sitemap from "../src/app/sitemap";

let failed = 0;
function eq<T>(actual: T, expected: T, label: string) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) console.log(`ok  ${label}`);
  else {
    failed += 1;
    console.error(`FAIL ${label}\n  expected ${e}\n  actual   ${a}`);
  }
}

const posts = getPosts();
const noindexed = posts.filter((post) => !isIndexablePost(post));
const kept = posts.filter(isIndexablePost);

eq(isIndexablePost({}), true, "noindex 값이 없으면 색인 대상이다");
eq(isIndexablePost({ noindex: false }), true, "noindex: false는 색인 대상이다");
eq(isIndexablePost({ noindex: true }), false, "noindex: true는 색인에서 뺀다");

// 주제 밖·의료·얇은 글은 noindex, 아이·학교·육아 글은 색인에 남는다(대표 글만 확인한다).
const noindexExpected = [
  "nginx-502-bad-gateway-oryu-wonin-haegyeol-bangbeop-5gaji",
  "2027-gonginhoegyesa-siheom-iljeong-eungsi-jagyeok-chongjeongri-hakjeom-yeongeo-jeomsu-gijun",
  "gapjakseureoun-damojeung-wonin-hormon-chiryobeop",
  "jeonripseon-bidaejeung-chogi-jeungsang-chekeuriseuteu-sobyeon-daecheobeop",
  "daesangpojin-baeksin-jeopjong-hu-geunyukton-balyeol-byeongwon-daecheobeop-4gaji",
  "starbucks-winter-frequency",
  "2026-year-end-tax-refund",
  "2026-youth-rent-support",
];
const keptExpected = [
  "2026-2027jeolgi-eorini-inpeulluenza-muryo-yebangjeopjong-daesang-gigan-2hoe-jeopjong-annae",
  "2027hagnyeondo-chodeunghakgyo-chwihak-tongjiseo-balgeup-sigi-yebisojip-iphak-yeongi-sincheong-bangbeop",
  "chodeung-neulbom-hakgyo-sincheong-bangbeop-daesang-unyeong-sigan-biyong-banghak-jung-iyong",
  "yukahyujik-geubyeo-sincheong-jagyeok-yogeon",
];
for (const slug of noindexExpected) eq(noindexed.some((post) => post.slug === slug), true, `noindex 글: ${slug}`);
for (const slug of keptExpected) eq(kept.some((post) => post.slug === slug), true, `색인 유지 글: ${slug}`);
eq(kept.every(isListedPost), true, "색인에 남은 글은 모두 초등·육아 목록 글이다");

// 지우지 않는다: 글 파일 수와 읽힌 글 수가 같다.
const files = fs.readdirSync(path.join(process.cwd(), "content", "posts")).filter((name) => name.endsWith(".html"));
eq(posts.length, files.length, "글 파일은 하나도 지워지지 않았다");
eq(getIndexablePosts().length, kept.length, "getIndexablePosts는 색인 대상 글만 돌려준다");

// 사이트맵: noindex 글은 빠지고 색인 글은 남는다.
const urls = sitemap().map((entry) => entry.url);
for (const post of noindexed) {
  eq(urls.some((url) => url.includes(`/blog/${post.slug}/`)), false, `사이트맵에서 빠짐: ${post.slug}`);
}
for (const post of kept) {
  eq(urls.some((url) => url.endsWith(`/blog/${post.slug}/`)), true, `사이트맵에 남음: ${post.slug}`);
}

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nall passed");
