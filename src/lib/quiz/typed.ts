import { chosungOf, isHangulSyllable, normalizeAnswer } from "@/lib/chosung";
import type { ChoiceItem } from "./types";

/** 비교용: 공백·문장부호를 빼고 영어는 소문자로. */
function squash(value: string) {
  return normalizeAnswer(value)
    .replace(/[.,!?~·'"‘’“”()\-]/g, "")
    .toLowerCase();
}

/** 끝에 붙인 존댓말(요, 이요, 입니다)은 떼고도 비교한다. */
function variants(value: string) {
  const base = squash(value);
  const out = [base];
  for (const ending of ["입니다", "이에요", "예요", "이요", "요"]) {
    if (base.length > ending.length && base.endsWith(ending)) out.push(base.slice(0, -ending.length));
  }
  return out;
}

/** 직접 쓴 답이 정답(또는 인정하는 다른 답)과 같은지. 띄어쓰기는 보지 않는다. */
export function isTypedCorrect(input: string, item: Pick<ChoiceItem, "answer" | "alt">) {
  const tries = variants(input);
  if (!tries[0]) return false;
  const accepted = [item.answer, ...(item.alt ?? [])].map(squash);
  return tries.some((value) => accepted.includes(value));
}

/**
 * 첫 번째로 틀렸을 때 보여 줄 힌트. 한글은 초성, 영어·숫자는 첫 글자만 보이고 나머지는 ○.
 * 예: 눈 깜짝할 새 -> ㄴ ㄲㅉㅎ ㅅ, USB -> U○○, 190000 -> 1○○○○○
 */
export function typedHint(answer: string) {
  return answer
    .split(" ")
    .map((word) =>
      Array.from(word)
        .map((char, position) => (isHangulSyllable(char) ? chosungOf(char) : position === 0 ? char : "○"))
        .join(""),
    )
    .join(" ");
}
