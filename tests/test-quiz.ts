import { CHOICE_QUESTIONS_PER_PLAY, drawChoiceQuestions, itemKey, stableOptions } from "../src/lib/quiz/engine";
import { CHOICE_QUIZZES, getChoiceQuiz, levelFromSlug, levelPath, levelTitle, quizGuidePath } from "../src/lib/quiz";
import { CHOSUNG_GUIDE_PATH } from "../src/lib/chosung-words";
import sitemap from "../src/app/sitemap";
import { LEVEL_IDS } from "../src/lib/quiz/types";
import { getQuiz, QUIZZES } from "../src/lib/tools";
import { quizLevels } from "../src/lib/quiz-levels";
import { QUIZ_GUIDES } from "../src/lib/quiz/guides";
import { CHOSUNG_GUIDES } from "../src/lib/chosung-guides";
import { GRADES, WORDS_BY_GRADE } from "../src/lib/chosung-words";
import type { LevelGuide } from "../src/lib/level-guide";

let failed = 0;
function check(ok: boolean, label: string) {
  if (!ok) {
    failed += 1;
    console.error(`FAIL ${label}`);
  }
}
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
  CHOICE_QUIZZES.map((quiz) => quiz.slug),
  ["proverb", "idiom", "spelling", "english", "mantis", "nonsense", "world", "pokemon"],
  "고르는 퀴즈 여덟 개",
);
eq(levelFromSlug("beginner"), "beginner", "slug -> 단계");
eq(levelFromSlug("grade-1"), undefined, "없는 단계");
eq(levelPath(getChoiceQuiz("proverb")!, "advanced"), "/quiz/proverb/advanced/", "단계 주소");
eq(quizGuidePath(getChoiceQuiz("proverb")!), "/quiz/proverb/guide/", "안내 주소");
eq(CHOSUNG_GUIDE_PATH, "/quiz/chosung/guide/", "초성 안내 주소");
{
  const urls = sitemap().map((entry) => entry.url);
  eq(urls.some((url) => url.endsWith("/quiz/chosung/guide/")), true, "사이트맵에 초성 가이드");
  for (const quiz of CHOICE_QUIZZES) {
    eq(urls.some((url) => url.endsWith(quizGuidePath(quiz))), true, `사이트맵에 ${quiz.slug} 가이드`);
  }
}
eq(levelTitle(getChoiceQuiz("proverb")!, "beginner"), "속담 퀴즈 초급 (초등 1~2학년)", "단계 제목");
eq(levelTitle(getChoiceQuiz("pokemon")!, "beginner"), "포켓몬 퀴즈 초급", "포켓몬 단계 제목에는 학년이 없다");
eq(getChoiceQuiz("pokemon")!.levels.beginner.emoji, "🔥", "포켓몬 초급 불꽃");
eq(getChoiceQuiz("pokemon")!.levels.intermediate.emoji, "🔥🔥", "포켓몬 중급 불꽃");
eq(getChoiceQuiz("pokemon")!.levels.advanced.emoji, "🔥🔥🔥", "포켓몬 고급 불꽃");

const themes = new Set<string>();
const emojis = new Set<string>();
for (const quiz of CHOICE_QUIZZES) {
  const tool = getQuiz(quiz.toolId);
  check(Boolean(tool), `${quiz.slug}: tools.ts QUIZZES에 등록`);
  eq(tool?.href, `/quiz/${quiz.slug}/`, `${quiz.slug}: 카드 주소`);
  eq(quizLevels(quiz.toolId).map((level) => level.href), LEVEL_IDS.map((level) => levelPath(quiz, level)), `${quiz.slug}: 허브 카드 단계 칩`);
  check(!themes.has(quiz.theme.accent), `${quiz.slug}: 퀴즈마다 다른 색`);
  themes.add(quiz.theme.accent);
  check(!emojis.has(quiz.emoji), `${quiz.slug}: 퀴즈마다 다른 이모지`);
  emojis.add(quiz.emoji);

  const keysInQuiz = new Map<string, string>();
  const intros = new Set<string>();
  for (const level of LEVEL_IDS) {
    const data = quiz.levels[level];
    const label = `${quiz.slug}/${level}`;
    eq(data.items.length >= 25, true, `${label}: 문제 25개 이상 (${data.items.length})`);
    check(data.intro.length >= 2, `${label}: 소개 문단 두 개 이상`);
    for (const text of data.intro) {
      check(!intros.has(text), `${label}: 소개 문단이 다른 단계와 겹침`);
      intros.add(text);
    }
    if (quiz.slug !== "nonsense") check(data.faqs.length >= 1, `${label}: 단계 FAQ`);
    check(data.description.length >= 40 && data.description.length <= 160, `${label}: 메타 설명 길이 (${data.description.length})`);

    // 초급은 보기 세 개, 고급은 네 개. 중급은 퀴즈에 따라 세 개(맞춤법 짝) 또는 네 개이고 한 단계 안에서는 같다.
    // 포켓몬은 초급·중급·고급 모두 보기 네 개다.
    const optionCount = quiz.slug === "pokemon" ? 4 : level === "beginner" ? 3 : level === "advanced" ? 4 : data.items[0].wrong.length + 1;
    check(optionCount === 3 || optionCount === 4, `${label}: 보기 수 3~4개`);
    const answers = new Set<string>();
    for (const item of data.items) {
      const name = `${label}: ${item.show ?? item.q}`;
      check(item.wrong.length + 1 === optionCount, `${name} 보기 ${optionCount}개 (${item.wrong.length + 1})`);
      check(!item.wrong.includes(item.answer), `${name} 오답에 정답이 섞임`);
      check(new Set(item.wrong).size === item.wrong.length, `${name} 오답 보기 중복`);
      check(item.answer.trim().length > 0 && item.explain.trim().length > 0, `${name} 정답과 풀이`);
      check(!/ 아닌 /.test([item.answer, ...item.wrong].join("|")), `${name} 보기에 임시 문구`);
      // 포켓몬은 서로 다른 문제가 같은 답을 가질 수 있다. 다른 퀴즈는 단계 안에서 정답이 겹치지 않는다.
      if (quiz.slug !== "pokemon") check(!answers.has(item.answer), `${label}: 정답 중복 ${item.answer}`);
      answers.add(item.answer);
      const key = itemKey(item);
      check(!keysInQuiz.has(key), `${label}: 문제 중복 (${keysInQuiz.get(key)}와 같음) ${key}`);
      keysInQuiz.set(key, level);
      const options = stableOptions(item);
      eq(options.length, optionCount, `${name} 미리 보기 보기 수`);
      eq(stableOptions(item), options, `${name} 미리 보기 순서가 늘 같다`);
      if (item.show?.includes("___")) check(item.show.split("___").length >= 2, `${name} 빈칸`);
    }

    const draw = drawChoiceQuestions(data.items);
    eq(draw.length, CHOICE_QUESTIONS_PER_PLAY, `${label}: 한 판은 10문제`);
    eq(new Set(draw.map(itemKey)).size, CHOICE_QUESTIONS_PER_PLAY, `${label}: 한 판에 같은 문제가 없다`);
    check(draw.every((item) => item.options.includes(item.answer) && item.options.length === optionCount), `${label}: 뽑은 문제에 정답 보기 포함`);
  }
}

eq(QUIZZES.map((quiz) => quiz.id), ["chosung-quiz", "proverb-quiz", "idiom-quiz", "spelling-quiz", "english-quiz", "mantis-quiz", "nonsense-quiz", "world-quiz", "pokemon-quiz"], "퀴즈 목록 순서");

// ---- 단계 안내 글(guide) ----
function guideText(guide: LevelGuide) {
  return [guide.covers, guide.compare, ...guide.tips].join(" ");
}
function grams(text: string) {
  const plain = text.replace(/\s+/g, "");
  const set = new Set<string>();
  for (let i = 0; i < plain.length - 3; i += 1) set.add(plain.slice(i, i + 4));
  return set;
}
function overlap(a: Set<string>, b: Set<string>) {
  let same = 0;
  for (const gram of a) if (b.has(gram)) same += 1;
  return same / Math.min(a.size, b.size);
}

const allGuides: { id: string; guide: LevelGuide }[] = [];
for (const quiz of CHOICE_QUIZZES) {
  for (const level of LEVEL_IDS) {
    const guide = QUIZ_GUIDES[quiz.slug]?.[level];
    const id = `${quiz.slug}/${level}`;
    check(Boolean(guide), `${id}: 안내 글이 있다`);
    if (!guide) continue;
    allGuides.push({ id, guide });
    const data = quiz.levels[level];
    // 예시는 실제 문제에 나오는 말이어야 한다. 빈칸(___)은 정답으로 채워 읽는다.
    const corpus = data.items
      .map((item) => [item.q, (item.show ?? "").replace("___", item.answer), item.answer, ...item.wrong, item.explain].join(" "))
      .join(" ");
    for (const example of guide.examples) check(corpus.includes(example), `${id}: 예시 "${example}"가 실제 문제에 나온다`);
  }
}
for (const grade of GRADES) {
  const guide = CHOSUNG_GUIDES[grade];
  const id = `chosung/grade-${grade}`;
  check(Boolean(guide), `${id}: 안내 글이 있다`);
  if (!guide) continue;
  allGuides.push({ id, guide });
  const words = WORDS_BY_GRADE[grade].map((item) => item.word);
  for (const example of guide.examples) check(words.includes(example), `${id}: 예시 "${example}"가 ${grade}학년 낱말이다`);
}
eq(allGuides.length, 30, "안내 글은 단계 페이지 30개 모두에 있다");
for (const { id, guide } of allGuides) {
  check(guide.covers.length >= 120, `${id}: covers가 충분히 길다 (${guide.covers.length}자)`);
  check(guide.compare.length >= 120, `${id}: compare가 충분히 길다 (${guide.compare.length}자)`);
  check(guide.tips.length === 3 && guide.tips.every((tip) => tip.length >= 40), `${id}: 팁 3개가 모두 40자 이상이다`);
  check(guide.examples.length >= 6, `${id}: 예시가 6개 이상이다`);
  check(new Set(guide.examples).size === guide.examples.length, `${id}: 예시가 겹치지 않는다`);
}
// 서로 다른 페이지의 안내 글은 문장이 겹치지 않는다.
const sentences = new Map<string, string>();
for (const { id, guide } of allGuides) {
  for (const part of [guide.covers, guide.compare, ...guide.tips]) {
    for (const sentence of part.split(/(?<=[.!?。])\s+/)) {
      const key = sentence.replace(/\s+/g, "");
      if (key.length < 12) continue;
      const other = sentences.get(key);
      check(!other || other === id, `${id}: 문장이 ${other}와 같다 → ${sentence.slice(0, 30)}`);
      sentences.set(key, id);
    }
  }
}
for (let i = 0; i < allGuides.length; i += 1) {
  for (let j = i + 1; j < allGuides.length; j += 1) {
    const score = overlap(grams(guideText(allGuides[i].guide)), grams(guideText(allGuides[j].guide)));
    check(score < 0.35, `${allGuides[i].id} ↔ ${allGuides[j].id}: 안내 글이 너무 비슷하다 (${score.toFixed(2)})`);
  }
}

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nall passed");
