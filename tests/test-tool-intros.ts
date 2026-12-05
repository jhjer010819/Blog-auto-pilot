import { TOOLS } from "../src/lib/tools";
import { TOOL_INTROS } from "../src/lib/tool-intros";
import sitemap from "../src/app/sitemap";

let failed = 0;
function check(ok: boolean, label: string) {
  if (!ok) {
    failed += 1;
    console.error(`FAIL ${label}`);
  } else console.log(`ok   ${label}`);
}

const external = TOOLS.filter((tool) => tool.external && tool.introHref);
check(external.map((tool) => tool.id).sort().join() === "fieldtrip,kidgame,timetable", "소개 페이지가 있는 외부 도구는 게임 추천·체험학습·시간표 셋이다");
check(TOOLS.find((tool) => tool.id === "taro")?.introHref === undefined, "타로는 건드리지 않았다(소개 페이지 없음)");

const urls = sitemap().map((entry) => entry.url);
for (const tool of external) {
  const intro = TOOL_INTROS.find((item) => item.toolId === tool.id);
  check(Boolean(intro), `${tool.id}: 소개 글이 있다`);
  if (!intro) continue;
  check(intro.path === tool.introHref, `${tool.id}: 소개 주소가 tools.ts와 같다`);
  const body = [...intro.about, ...intro.inputs, ...intro.audience, ...intro.steps, ...intro.notes, ...intro.faqs.map((f) => f.answer)].join("");
  check(body.length >= 1200, `${tool.id}: 본문이 충분히 길다 (${body.length}자)`);
  check(intro.about.join("").includes(new URL(tool.href!).host), `${tool.id}: 본문이 하위 주소를 밝힌다`);
  check(intro.steps.length >= 4 && intro.audience.length >= 4 && intro.faqs.length >= 4, `${tool.id}: 사용 순서·대상·FAQ가 각각 4개 이상이다`);
  check(intro.readMore.every((link) => link.href.startsWith("/")), `${tool.id}: 함께 읽을 글은 본 사이트 안의 주소다`);
  check(urls.includes(`https://mymallow.cloud${intro.path}`), `${tool.id}: 사이트맵에 소개 페이지가 있다`);
}

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nall passed");
