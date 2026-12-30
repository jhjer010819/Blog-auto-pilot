import Link from "next/link";
import { stableOptions } from "@/lib/quiz/engine";
import { levelPath, neighborLevels, quizGuidePath, quizHubPath } from "@/lib/quiz";
import { LEVEL_IDS, LEVEL_META, levelPool, type ChoiceItem, type ChoiceQuizDef, type LevelId } from "@/lib/quiz/types";

/** 단계 페이지와 허브에서 보여 주는 대표 문제. 풀 전체에서 일정 간격으로 고른다. */
export function sampleItems(items: ChoiceItem[], count: number) {
  const step = Math.floor(items.length / count);
  return Array.from({ length: count }, (_, i) => items[i * step]);
}

export function ChoiceSamplePreview({ quiz, level, count = 6 }: { quiz: ChoiceQuizDef; level: LevelId; count?: number }) {
  const { theme } = quiz;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {sampleItems(quiz.levels[level].items, count).map((item) => (
        <li
          key={item.q + (item.show ?? "") + item.answer}
          className="rounded-[24px] px-4 py-3.5"
          style={{ background: theme.soft, border: `1.5px solid ${theme.border}` }}
        >
          <p className="text-[13px] font-bold leading-5 text-[#5c6675]">{item.q}</p>
          {item.show ? (
            <p className="mt-1 text-[16px] font-extrabold leading-7 tracking-[-0.02em] text-[#121417]">{item.show}</p>
          ) : null}
          <ol className="mt-2 grid gap-1 text-[14px] leading-6 text-[#3f4754]">
            {stableOptions(item).map((option, position) => (
              <li key={option} className="flex gap-2">
                <span className="font-extrabold" style={{ color: theme.text }}>
                  {position + 1}
                </span>
                <span>{option}</span>
              </li>
            ))}
          </ol>
          <details className="chosung-answer mt-2">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[13px] font-extrabold [&::-webkit-details-marker]:hidden">
              <span style={{ color: theme.text }}>정답 보기</span>
            </summary>
            <p className="mt-2 text-[17px] font-extrabold tracking-[-0.02em] text-[#121417]">{item.answer}</p>
            <p className="mt-1 text-[13px] leading-6 text-[#5c6675]">{item.explain}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function ChoiceLevelNav({ quiz, level }: { quiz: ChoiceQuizDef; level: LevelId }) {
  const { theme } = quiz;
  const { prev, next } = neighborLevels(level);
  const hub = quizHubPath(quiz);
  return (
    <nav aria-label="다른 단계" className="mt-4">
      <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">다른 단계 {quiz.name}</h3>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {prev ? (
          <NavButton quiz={quiz} href={levelPath(quiz, prev)} label={`← ${quiz.levels[prev].emoji} ${LEVEL_META[prev].label}`} />
        ) : (
          <NavButton quiz={quiz} href={hub} label="← 단계 선택" />
        )}
        {next ? (
          <NavButton quiz={quiz} href={levelPath(quiz, next)} label={`${LEVEL_META[next].label} ${quiz.levels[next].emoji} →`} />
        ) : (
          <NavButton quiz={quiz} href={hub} label="단계 선택 →" />
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {LEVEL_IDS.map((item) => {
          const current = item === level;
          const text = quiz.hideGradeLabels
            ? `${quiz.levels[item].emoji} ${LEVEL_META[item].label}`
            : `${quiz.levels[item].emoji} ${LEVEL_META[item].label} · ${LEVEL_META[item].grades.replace("초등 ", "")}`;
          return (
            <li key={item}>
              {current ? (
                <span
                  aria-current="page"
                  className="grid h-12 place-items-center rounded-full px-4 text-[14px] font-extrabold text-white"
                  style={{ background: theme.accent }}
                >
                  {text}
                </span>
              ) : (
                <Link
                  href={levelPath(quiz, item)}
                  className="grid h-12 place-items-center rounded-full px-4 text-[14px] font-bold"
                  style={{ border: `1.5px solid ${theme.border}`, color: theme.text, background: theme.soft }}
                >
                  {text}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[14px]">
        <Link href={hub} className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
          {quiz.name} 처음으로 돌아가기
        </Link>
        <span className="mx-2 text-[#cbd5e1]">·</span>
        <Link href="/quiz/" className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
          다른 퀴즈 보기
        </Link>
      </p>
    </nav>
  );
}

/** 퀴즈만 있는 단계 페이지 아래의 작은 길잡이: 단계 칩과 안내·다른 퀴즈 링크. */
export function ChoiceLevelChips({ quiz, level }: { quiz: ChoiceQuizDef; level: LevelId }) {
  const { theme } = quiz;
  return (
    <nav aria-label="다른 단계" className="px-1">
      <ul className="flex flex-wrap justify-center gap-2">
        {LEVEL_IDS.map((item) => {
          const current = item === level;
          const text = `${quiz.levels[item].emoji} ${LEVEL_META[item].label}`;
          return (
            <li key={item}>
              {current ? (
                <span
                  aria-current="page"
                  className="grid h-11 place-items-center rounded-full px-4 text-[14px] font-extrabold text-white"
                  style={{ background: theme.accent }}
                >
                  {text}
                </span>
              ) : (
                <Link
                  href={levelPath(quiz, item)}
                  className="grid h-11 place-items-center rounded-full px-4 text-[14px] font-bold"
                  style={{ border: `1.5px solid ${theme.border}`, color: theme.text, background: "#fff" }}
                >
                  {text}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-center text-[14px]">
        <Link href={quizGuidePath(quiz)} className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
          {quiz.name} 안내
        </Link>
        <span className="mx-2 text-[#cbd5e1]">·</span>
        <Link href="/quiz/" className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
          다른 퀴즈
        </Link>
      </p>
    </nav>
  );
}

function NavButton({ quiz, href, label }: { quiz: ChoiceQuizDef; href: string; label: string }) {
  return (
    <Link
      href={href}
      className="grid h-14 place-items-center rounded-[22px] text-[16px] font-extrabold"
      style={{ background: quiz.theme.soft, color: quiz.theme.text, border: `1.5px solid ${quiz.theme.border}` }}
    >
      {label}
    </Link>
  );
}

export function ChoiceLevelPicker({ quiz, simple = false }: { quiz: ChoiceQuizDef; simple?: boolean }) {
  const { theme } = quiz;
  return (
    <section
      aria-label="단계 고르기"
      className="rounded-[28px] border border-[#e8edf3] bg-white px-4 py-5 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8 sm:py-7"
    >
      {simple ? (
        <div>
          <p className="text-[14px] font-bold" style={{ color: theme.text }}>
            {quiz.emoji} {quiz.name}
          </p>
          <h2 className="mt-0.5 text-[20px] font-extrabold tracking-[-0.03em] text-[#121417]">단계를 골라 시작해요</h2>
        </div>
      ) : (
        <h2 className="text-[18px] font-extrabold tracking-[-0.03em] text-[#121417] sm:text-[20px]">단계를 골라 시작해요</h2>
      )}
      <ul className="mt-4 grid gap-3">
        {LEVEL_IDS.map((level) => {
          const data = quiz.levels[level];
          return (
            <li key={level} className="min-w-0">
              <Link
                href={levelPath(quiz, level)}
                className="flex min-h-[96px] items-center gap-4 rounded-[26px] px-4 py-3.5 active:scale-[0.99]"
                style={{ background: theme.soft, border: `2px solid ${theme.border}` }}
              >
                <span
                  className={`grid h-16 shrink-0 place-items-center rounded-[22px] bg-white leading-none ${
                    [...data.emoji].length > 1 ? "w-[76px] px-1 text-[16px] tracking-[-0.12em]" : "w-16 text-[28px]"
                  }`}
                  style={{ border: `2px solid ${theme.border}`, boxShadow: `0 3px 0 ${theme.border}` }}
                  aria-hidden="true"
                >
                  <span className="whitespace-nowrap">{data.emoji}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-extrabold tracking-[-0.03em] text-[#121417]">
                    {LEVEL_META[level].label}
                    {quiz.hideGradeLabels ? null : (
                      <span className="ml-1.5 text-[14px] font-bold" style={{ color: theme.text }}>
                        {LEVEL_META[level].grades}
                      </span>
                    )}
                  </span>
                  {simple ? (
                    <SampleLine item={shortestItem(data.items)} color={theme.text} />
                  ) : (
                    <span className="mt-1 block text-[13px] font-semibold text-[#8b93a1]">
                      {levelPool(data).length}문제 중 10문제 · 보기 {data.items[0].wrong.length + 1}개
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {simple ? (
        <p className="mt-4 text-center text-[14px]">
          <Link href="/quiz/" className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
            다른 퀴즈 보기
          </Link>
        </p>
      ) : null}
    </section>
  );
}

/** 퀴즈만 남긴 허브 아래의 짧은 요약. 자세한 글은 안내 페이지로 보낸다. */
export function ChoiceQuizSummary({ quiz }: { quiz: ChoiceQuizDef }) {
  if (!quiz.hubSummary?.length) return null;
  return (
    <section
      aria-label={`${quiz.name} 소개`}
      className="rounded-[22px] border border-[#e8edf3] bg-white px-5 py-5 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8"
    >
      <h2 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">{quiz.name}는 이런 퀴즈예요</h2>
      <ul className="mt-2 space-y-1.5 text-[14px] leading-6 text-[#3f4754]">
        {quiz.hubSummary.map((text) => (
          <li key={text} className="flex gap-2">
            <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: quiz.theme.accent }} />
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[14px]">
        <Link href={quizGuidePath(quiz)} className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
          단계별 범위와 부모님 도움말 보기 →
        </Link>
      </p>
    </section>
  );
}

/** 카드 한 줄에 다 들어가는 첫 문제를 예시로 고른다(앞쪽 문제가 그 단계를 잘 보여 준다). 없으면 가장 짧은 문제. */
function shortestItem(items: ChoiceItem[]) {
  // 한글은 영문보다 폭이 넓어 두 칸으로 센다.
  const width = (text: string) => [...text].reduce((sum, ch) => sum + (/[\u3131-\uD7A3]/.test(ch) ? 2 : 1), 0);
  const size = (item: ChoiceItem) => width(item.show ?? item.q) + width(item.answer);
  return items.find((item) => size(item) <= 28) ?? items.reduce((best, item) => (size(item) < size(best) ? item : best));
}

/** 단계 카드 안의 예시 한 줄: "예) 🍎 → apple" */
function SampleLine({ item, color }: { item: ChoiceItem; color: string }) {
  return (
    <span data-sample-line className="mt-1 block text-[14px] font-bold leading-6 text-[#3f4754]">
      <span className="mr-1 text-[12px] font-semibold text-[#8b93a1]">예)</span>
      {item.show ?? item.q} <span style={{ color }}>→ {item.answer}</span>
    </span>
  );
}
