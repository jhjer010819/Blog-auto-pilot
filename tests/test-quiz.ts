import { CHOICE_QUESTIONS_PER_PLAY, drawChoiceQuestions, itemKey, stableOptions } from "../src/lib/quiz/engine";
import { CHOICE_QUIZZES, getChoiceQuiz, levelFromSlug, levelPath, levelTitle } from "../src/lib/quiz";
import { LEVEL_IDS } from "../src/lib/quiz/types";
import { getQuiz, QUIZZES } from "../src/lib/tools";
import { quizLevels } from "../src/lib/quiz-levels";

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
  ["proverb", "idiom", "spelling", "english", "mantis"],
  "고르는 퀴즈 다섯 개",
);
eq(levelFromSlug("beginner"), "beginner", "slug -> 단계");
eq(levelFromSlug("grade-1"), undefined, "없는 단계");
eq(levelPath(getChoiceQuiz("proverb")!, "advanced"), "/quiz/proverb/advanced/", "단계 주소");
eq(levelTitle(getChoiceQuiz("proverb")!, "beginner"), "속담 퀴즈 초급 (초등 1~2학년)", "단계 제목");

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
    eq(data.items.length >= 25 && data.items.length <= 30, true, `${label}: 문제 25~30개 (${data.items.length})`);
    check(data.intro.length >= 2, `${label}: 소개 문단 두 개 이상`);
    for (const text of data.intro) {
      check(!intros.has(text), `${label}: 소개 문단이 다른 단계와 겹침`);
      intros.add(text);
    }
    check(data.faqs.length >= 1, `${label}: 단계 FAQ`);
    check(data.description.length >= 40 && data.description.length <= 160, `${label}: 메타 설명 길이 (${data.description.length})`);

    // 초급은 보기 세 개, 고급은 네 개. 중급은 퀴즈에 따라 세 개(맞춤법 짝) 또는 네 개이고 한 단계 안에서는 같다.
    const optionCount = level === "beginner" ? 3 : level === "advanced" ? 4 : data.items[0].wrong.length + 1;
    check(optionCount === 3 || optionCount === 4, `${label}: 보기 수 3~4개`);
    const answers = new Set<string>();
    for (const item of data.items) {
      const name = `${label}: ${item.show ?? item.q}`;
      check(item.wrong.length + 1 === optionCount, `${name} 보기 ${optionCount}개 (${item.wrong.length + 1})`);
      check(!item.wrong.includes(item.answer), `${name} 오답에 정답이 섞임`);
      check(new Set(item.wrong).size === item.wrong.length, `${name} 오답 보기 중복`);
      check(item.answer.trim().length > 0 && item.explain.trim().length > 0, `${name} 정답과 풀이`);
      check(!/ 아닌 /.test([item.answer, ...item.wrong].join("|")), `${name} 보기에 임시 문구`);
      check(!answers.has(item.answer), `${label}: 정답 중복 ${item.answer}`);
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

eq(QUIZZES.map((quiz) => quiz.id), ["chosung-quiz", "proverb-quiz", "idiom-quiz", "spelling-quiz", "english-quiz", "mantis-quiz"], "퀴즈 목록 순서");

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nall passed");
