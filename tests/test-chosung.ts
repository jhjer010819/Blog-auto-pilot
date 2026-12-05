import { chosungOf, chosungLetters, isCorrectAnswer, maxHints, normalizeAnswer, drawQuestions, QUESTIONS_PER_PLAY } from "../src/lib/chosung";
import { GRADES, WORDS_BY_GRADE, gradeFromSlug, gradeSlug } from "../src/lib/chosung-words";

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

eq(chosungOf("사과"), "ㅅㄱ", "사과 초성");
eq(chosungOf("토끼"), "ㅌㄲ", "토끼 쌍자음");
eq(chosungOf("딸기"), "ㄸㄱ", "딸기 쌍자음");
eq(chosungOf("눈썹"), "ㄴㅆ", "눈썹 쌍자음");
eq(chosungOf("띄어쓰기"), "ㄸㅇㅆㄱ", "띄어쓰기 쌍자음");
eq(chosungOf("뺄셈"), "ㅃㅅ", "뺄셈 쌍자음");
eq(chosungOf("쓰레기통"), "ㅆㄹㄱㅌ", "쓰레기통");
eq(chosungOf("미끄럼틀"), "ㅁㄲㄹㅌ", "미끄럼틀");
eq(chosungOf("국회"), "ㄱㅎ", "국회");
eq(chosungOf("꽃"), "ㄲ", "꽃");
eq(chosungOf("깎다"), "ㄲㄷ", "깎다");
eq(chosungOf("짜장면"), "ㅉㅈㅁ", "짜장면 ㅉ");
eq(chosungLetters("가 나").join(""), "ㄱ ㄴ", "공백은 그대로");
eq(normalizeAnswer(" 사 과\n"), "사과", "공백 제거");
eq(isCorrectAnswer("사 과", { word: "사과", hint: "" }), true, "띄어 써도 정답");
eq(isCorrectAnswer("  ", { word: "사과", hint: "" }), false, "빈 입력은 오답");
eq(isCorrectAnswer("재료", { word: "자료", hint: "", alt: ["재료"] }), true, "alt 정답");
eq(maxHints("사과"), 1, "두 글자는 힌트 한 번");
eq(maxHints("바나나"), 2, "세 글자는 힌트 두 번");

const seen = new Map<string, number>();
for (const grade of GRADES) {
  const pool = WORDS_BY_GRADE[grade];
  eq(pool.length >= 25 && pool.length <= 30, true, `${grade}학년 낱말은 25~30개 (${pool.length})`);

  const chosungs = new Set<string>();
  for (const entry of pool) {
    const cho = chosungOf(entry.word);
    if (chosungs.has(cho)) {
      failed += 1;
      console.error(`FAIL ${grade}학년 초성 중복: ${cho} (${entry.word})`);
    }
    chosungs.add(cho);

    if (seen.has(entry.word)) {
      failed += 1;
      console.error(`FAIL 학년 간 중복 낱말: ${entry.word} (${seen.get(entry.word)}학년, ${grade}학년)`);
    }
    seen.set(entry.word, grade);

    if (!/^[가-힣]+$/.test(entry.word)) {
      failed += 1;
      console.error(`FAIL 한글이 아닌 글자: ${entry.word}`);
    }
    if (entry.word.length < 2) {
      failed += 1;
      console.error(`FAIL 한 글자 낱말: ${entry.word}`);
    }
    if (entry.hint.includes(entry.word)) {
      failed += 1;
      console.error(`FAIL 뜻풀이에 정답이 들어 있음: ${entry.word}`);
    }
    for (const other of pool) {
      if (other.word !== entry.word && entry.hint.includes(other.word)) {
        failed += 1;
        console.error(`FAIL ${entry.word}의 뜻풀이에 같은 학년 다른 정답(${other.word})이 들어 있음`);
      }
    }
    for (const alt of entry.alt ?? []) {
      if (chosungOf(alt) !== cho) {
        failed += 1;
        console.error(`FAIL alt 초성 불일치: ${entry.word} / ${alt}`);
      }
    }
  }

  const draw = drawQuestions(pool);
  eq(draw.length, QUESTIONS_PER_PLAY, `${grade}학년 한 판은 10문제`);
  eq(new Set(draw.map((item) => item.word)).size, QUESTIONS_PER_PLAY, `${grade}학년 한 판에 같은 낱말이 없다`);
}

eq(gradeFromSlug("grade-3"), 3, "slug -> 학년");
eq(gradeFromSlug("grade-7"), undefined, "없는 학년");
eq(gradeSlug(6), "grade-6", "학년 -> slug");

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nall passed");
