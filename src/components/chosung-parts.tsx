import Link from "next/link";
import { chosungLetters } from "@/lib/chosung";
import { GRADES, gradePath, WORDS_BY_GRADE, type Grade } from "@/lib/chosung-words";
import { GRADE_INFO } from "@/lib/chosung-info";

const ACCENT = "#c026d3";
const SOFT = "#fdf4ff";
const BORDER = "#f5d0fe";

/** 학년 페이지와 허브에서 보여 주는 대표 낱말. 풀 전체에서 일정 간격으로 고른다. */
export function sampleWords(grade: Grade, count: number) {
  const pool = WORDS_BY_GRADE[grade];
  const step = Math.floor(pool.length / count);
  return Array.from({ length: count }, (_, i) => pool[i * step]);
}

export function SamplePreview({ grade, count = 6 }: { grade: Grade; count?: number }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {sampleWords(grade, count).map((entry) => (
        <li
          key={entry.word}
          className="rounded-2xl px-4 py-3"
          style={{ background: SOFT, border: `1px solid ${BORDER}` }}
        >
          <p className="flex items-baseline gap-2">
            <span className="text-[18px] font-extrabold tracking-[0.12em]" style={{ color: ACCENT }}>
              {chosungLetters(entry.word).join("")}
            </span>
            <span className="text-[13px] font-semibold text-[#6b7280]">→</span>
            <span className="text-[17px] font-extrabold text-[#121417]">{entry.word}</span>
          </p>
          <p className="mt-1 text-[14px] leading-6 text-[#3f4754]">{entry.hint}</p>
        </li>
      ))}
    </ul>
  );
}

export function GradeNav({ grade }: { grade: Grade }) {
  const prev = grade > 1 ? ((grade - 1) as Grade) : null;
  const next = grade < 6 ? ((grade + 1) as Grade) : null;
  return (
    <nav
      aria-label="다른 학년"
      className="rounded-[22px] border border-[#e8edf3] bg-white px-5 py-5 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8"
    >
      <h2 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">다른 학년 퀴즈</h2>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {prev ? (
          <NavLink href={gradePath(prev)} label={`← ${prev}학년`} />
        ) : (
          <NavLink href="/tools/chosung-quiz/" label="← 학년 선택" />
        )}
        {next ? (
          <NavLink href={gradePath(next)} label={`${next}학년 →`} />
        ) : (
          <NavLink href="/tools/chosung-quiz/" label="학년 선택 →" />
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {GRADES.map((item) => (
          <li key={item}>
            {item === grade ? (
              <span
                aria-current="page"
                className="grid h-11 min-w-[56px] place-items-center rounded-full px-4 text-[15px] font-extrabold text-white"
                style={{ background: ACCENT }}
              >
                {item}학년
              </span>
            ) : (
              <Link
                href={gradePath(item)}
                className="grid h-11 min-w-[56px] place-items-center rounded-full bg-white px-4 text-[15px] font-bold"
                style={{ border: `1px solid ${BORDER}`, color: "#a21caf" }}
              >
                {item}학년
              </Link>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[14px]">
        <Link href="/tools/chosung-quiz/" className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
          초성 퀴즈 처음으로 돌아가기
        </Link>
      </p>
    </nav>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="grid h-12 place-items-center rounded-2xl text-[16px] font-bold"
      style={{ background: SOFT, color: "#a21caf", border: `1px solid ${BORDER}` }}
    >
      {label}
    </Link>
  );
}

export function GradePicker() {
  return (
    <section
      aria-label="학년 고르기"
      className="rounded-[22px] bg-white px-4 py-5 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8 sm:py-7"
      style={{ border: `1px solid ${BORDER}` }}
    >
      <h2 className="text-[18px] font-extrabold tracking-[-0.03em] text-[#121417] sm:text-[20px]">
        학년을 골라 시작해요
      </h2>
      <p className="mt-1 text-[14px] leading-6 text-[#5c6675]">한 판은 열 문제예요. 학년이 올라갈수록 어려워져요.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {GRADES.map((grade) => (
          <li key={grade}>
            <Link
              href={gradePath(grade)}
              className="flex min-h-[84px] items-center gap-4 rounded-2xl px-4 py-3 active:scale-[0.99]"
              style={{ background: SOFT, border: `2px solid ${BORDER}` }}
            >
              <span
                className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-[26px] font-extrabold text-white"
                style={{ background: ACCENT }}
                aria-hidden="true"
              >
                {grade}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] font-extrabold tracking-[-0.03em] text-[#121417]">
                  {grade}학년
                </span>
                <span className="mt-0.5 block text-[13px] leading-5 text-[#5c6675]">{GRADE_INFO[grade].tagline}</span>
                <span className="mt-1 block text-[16px] font-extrabold tracking-[0.12em]" style={{ color: ACCENT }}>
                  {sampleWords(grade, 3)
                    .map((entry) => chosungLetters(entry.word).join(""))
                    .join("  ·  ")}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
