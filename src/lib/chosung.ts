/** 한글 음절의 초성을 뽑고, 정답을 비교하는 도구. */

const CHOSUNG = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

const HANGUL_BASE = 0xac00;
const HANGUL_LAST = 0xd7a3;
const SYLLABLE_PER_CHOSUNG = 21 * 28;

export function isHangulSyllable(char: string) {
  const code = char.charCodeAt(0);
  return code >= HANGUL_BASE && code <= HANGUL_LAST;
}

/** 음절 하나의 초성. 한글 음절이 아니면 그대로 돌려준다. */
export function chosungOfChar(char: string) {
  if (!isHangulSyllable(char)) return char;
  return CHOSUNG[Math.floor((char.charCodeAt(0) - HANGUL_BASE) / SYLLABLE_PER_CHOSUNG)];
}

/** 낱말의 초성 배열. 예: 사과 -> ["ㅅ", "ㄱ"], 토끼 -> ["ㅌ", "ㄲ"] */
export function chosungLetters(word: string) {
  return Array.from(word.normalize("NFC")).map(chosungOfChar);
}

export function chosungOf(word: string) {
  return chosungLetters(word).join("");
}

/** 입력을 비교하기 좋게 다듬는다. 공백(스페이스·탭·줄바꿈 포함)을 모두 없앤다. */
export function normalizeAnswer(value: string) {
  return value.normalize("NFC").replace(/\s+/g, "");
}

export type QuizWord = {
  word: string;
  /** 정답을 그대로 말하지 않는 짧은 뜻풀이 */
  hint: string;
  /** 같은 초성으로 인정할 다른 정답 */
  alt?: string[];
};

export function isCorrectAnswer(input: string, entry: QuizWord) {
  const answer = normalizeAnswer(input);
  if (!answer) return false;
  return [entry.word, ...(entry.alt ?? [])].some((candidate) => normalizeAnswer(candidate) === answer);
}

/** 힌트 한 번에 글자 하나. 앞에서부터 차례로 보여 주고, 마지막 글자 하나는 남겨 둔다. */
export function maxHints(word: string) {
  return Math.max(0, Array.from(word).length - 1);
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QUESTIONS_PER_PLAY = 10;

export function drawQuestions(pool: readonly QuizWord[], random: () => number = Math.random) {
  return shuffle(pool, random).slice(0, QUESTIONS_PER_PLAY);
}
