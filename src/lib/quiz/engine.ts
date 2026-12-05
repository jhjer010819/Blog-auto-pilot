import type { ChoiceItem } from "./types";

export const CHOICE_QUESTIONS_PER_PLAY = 10;

export function shuffle<T>(list: T[], random: () => number = Math.random): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export type DrawnQuestion = ChoiceItem & { options: string[] };

/** 풀에서 열 문제를 뽑고, 문제마다 정답과 오답 보기를 섞는다. */
export function drawChoiceQuestions(
  items: ChoiceItem[],
  count = CHOICE_QUESTIONS_PER_PLAY,
  random: () => number = Math.random,
): DrawnQuestion[] {
  return shuffle(items, random)
    .slice(0, count)
    .map((item) => ({ ...item, options: shuffle([item.answer, ...item.wrong], random) }));
}

/** 같은 문자열이면 늘 같은 순서가 나오는 섞기. 정적 페이지 미리 보기에 쓴다. */
export function stableOptions(item: ChoiceItem): string[] {
  let seed = 0;
  for (const ch of item.q + (item.show ?? "") + item.answer) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return shuffle([item.answer, ...item.wrong], random);
}

/** 문제를 가려내는 열쇠. 크게 보여 줄 것이 없는 문제는 묻는 말이 같을 수 있어 정답까지 붙인다. */
export function itemKey(item: ChoiceItem) {
  return item.show ? `${item.q}|${item.show}` : `${item.q}|=${item.answer}`;
}
