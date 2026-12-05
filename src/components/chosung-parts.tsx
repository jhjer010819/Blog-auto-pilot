import Link from "next/link";
import { chosungLetters } from "@/lib/chosung";
import { GRADE_INFO, GRADE_THEME } from "@/lib/chosung-info";
import { GRADES, gradePath, WORDS_BY_GRADE, type Grade } from "@/lib/chosung-words";

/** 학년 페이지와 허브에서 보여 주는 대표 낱말. 풀 전체에서 일정 간격으로 고른다. */
export function sampleWords(grade: Grade, count: number) {
  const pool = WORDS_BY_GRADE[grade];
  const step = Math.floor(pool.length / count);
  return Array.from({ length: count }, (_, i) => pool[i * step]);
}

export function SamplePreview({ grade, count = 6 }: { grade: Grade; count?: number }) {
  const theme = GRADE_THEME[grade];
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {sampleWords(grade, count).map((entry) => (
        <li
          key={entry.word}
          className="rounded-[24px] px-4 py-3.5"
          style={{ background: theme.soft, border: `1.5px solid ${theme.border}` }}
        >
          <p className="flex flex-wrap items-center gap-1.5">
            {chosungLetters(entry.word).map((letter, position) => (
              <span
                key={`${entry.word}-${position}`}
                className="grid h-9 min-w-9 place-items-center rounded-xl bg-white text-[16px] font-extrabold"
                style={{ color: theme.text, border: `1.5px solid ${theme.border}`, boxShadow: `0 2px 0 ${theme.border}` }}
              >
                {letter}
              </span>
            ))}
          </p>
          <p className="mt-2 text-[14px] leading-6 text-[#3f4754]">{entry.hint}</p>
          <details className="chosung-answer mt-2">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[13px] font-extrabold [&::-webkit-details-marker]:hidden">
              <span style={{ color: theme.text }}>정답 보기</span>
            </summary>
            <p className="mt-2 text-[18px] font-extrabold tracking-[-0.03em] text-[#121417]">{entry.word}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function GradeNav({ grade }: { grade: Grade }) {
  const theme = GRADE_THEME[grade];
  const prev = grade > 1 ? ((grade - 1) as Grade) : null;
  const next = grade < 6 ? ((grade + 1) as Grade) : null;
  return (
    <nav aria-label="다른 학년" className="mt-4">
      <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">다른 학년 퀴즈</h3>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {prev ? (
          <NavLink href={gradePath(prev)} grade={prev} label={`${GRADE_THEME[prev].emoji} ${prev}학년`} />
        ) : (
          <NavLink href="/tools/chosung-quiz/" grade={grade} label="학년 선택" />
        )}
        {next ? (
          <NavLink href={gradePath(next)} grade={next} label={`${next}학년 ${GRADE_THEME[next].emoji}`} />
        ) : (
          <NavLink href="/tools/chosung-quiz/" grade={grade} label="학년 선택" />
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {GRADES.map((item) => {
          const itemTheme = GRADE_THEME[item];
          const current = item === grade;
          return (
            <li key={item}>
              {current ? (
                <span
                  aria-current="page"
                  className="grid h-12 min-w-[56px] place-items-center rounded-full px-3.5 text-[15px] font-extrabold text-white"
                  style={{ background: theme.accent }}
                >
                  {itemTheme.emoji} {item}
                </span>
              ) : (
                <Link
                  href={gradePath(item)}
                  className="grid h-12 min-w-[56px] place-items-center rounded-full bg-white px-3.5 text-[15px] font-bold"
                  style={{ border: `1.5px solid ${itemTheme.border}`, color: itemTheme.text, background: itemTheme.soft }}
                >
                  {itemTheme.emoji} {item}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[14px]">
        <Link href="/tools/chosung-quiz/" className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
          초성 퀴즈 처음으로 돌아가기
        </Link>
      </p>
    </nav>
  );
}

function NavLink({ href, label, grade }: { href: string; label: string; grade: Grade }) {
  const theme = GRADE_THEME[grade];
  return (
    <Link
      href={href}
      className="grid h-14 place-items-center rounded-[22px] text-[16px] font-extrabold"
      style={{ background: theme.soft, color: theme.text, border: `1.5px solid ${theme.border}` }}
    >
      {label}
    </Link>
  );
}

export function GradePicker() {
  return (
    <section
      aria-label="학년 고르기"
      className="rounded-[28px] border border-[#e8edf3] bg-white px-4 py-5 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8 sm:py-7"
    >
      <h2 className="text-[18px] font-extrabold tracking-[-0.03em] text-[#121417] sm:text-[20px]">
        학년을 골라 시작해요
      </h2>
      <p className="mt-1 text-[15px] leading-6 text-[#5c6675]">한 판은 열 문제예요. 학년이 올라갈수록 어려워져요.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {GRADES.map((grade) => {
          const theme = GRADE_THEME[grade];
          return (
            <li key={grade}>
              <Link
                href={gradePath(grade)}
                className="flex min-h-[96px] items-center gap-4 rounded-[26px] px-4 py-3.5 active:scale-[0.99]"
                style={{ background: theme.soft, border: `2px solid ${theme.border}` }}
              >
                <span
                  className="grid h-16 w-16 shrink-0 place-items-center rounded-[22px] bg-white text-[28px] leading-none"
                  style={{ border: `2px solid ${theme.border}`, boxShadow: `0 3px 0 ${theme.border}` }}
                  aria-hidden="true"
                >
                  {theme.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-extrabold tracking-[-0.03em] text-[#121417]">
                    {grade}학년
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-[#5c6675]">{GRADE_INFO[grade].tagline}</span>
                  <span className="mt-1.5 block text-[15px] font-extrabold tracking-[0.12em]" style={{ color: theme.text }}>
                    {sampleWords(grade, 3)
                      .map((entry) => chosungLetters(entry.word).join(""))
                      .join("  ·  ")}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
