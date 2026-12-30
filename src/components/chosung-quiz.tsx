"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  chosungLetters,
  drawQuestions,
  isCorrectAnswer,
  maxHints,
  QUESTIONS_PER_PLAY,
  type QuizWord,
} from "@/lib/chosung";
import { GRADE_THEME } from "@/lib/chosung-info";
import { QuizResultMore } from "./quiz-result-more";
import { challengeText, QuizShareButton } from "./quiz-share";
import { CHOSUNG_HUB_PATH, gradePath, WORDS_BY_GRADE, type Grade } from "@/lib/chosung-words";

type Status = "correct" | "hinted" | "revealed" | "skipped";
type Answered = { entry: QuizWord; status: Status };
type Feedback = "idle" | "wrong" | "correct" | "revealed";

const STATUS_LABEL: Record<Status, string> = {
  correct: "정답",
  hinted: "힌트로 정답",
  revealed: "정답 확인",
  skipped: "넘어감",
};

function praise(score: number) {
  if (score === QUESTIONS_PER_PLAY) return "만점이에요! 낱말 박사예요 😄";
  if (score >= 8) return "대단해요! 거의 다 맞혔어요.";
  if (score >= 5) return "잘했어요! 틀린 낱말은 뜻을 다시 읽어 봐요.";
  return "괜찮아요. 뜻을 읽고 한 번 더 도전해 봐요!";
}

export function ChosungQuiz({ grade }: { grade: Grade }) {
  const theme = GRADE_THEME[grade];
  const [phase, setPhase] = useState<"ready" | "play" | "result">("ready");
  const [questions, setQuestions] = useState<QuizWord[]>([]);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<Answered[]>([]);
  const [input, setInput] = useState("");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>("idle");
  const rootRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);

  const current = questions[index];
  const locked = feedback === "correct" || feedback === "revealed";

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    rootRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [phase]);

  useEffect(() => {
    if (phase !== "play") return;
    if (locked) nextRef.current?.focus({ preventScroll: true });
    else inputRef.current?.focus({ preventScroll: true });
  }, [phase, index, locked]);

  function start() {
    setQuestions(drawQuestions(WORDS_BY_GRADE[grade]));
    setIndex(0);
    setAnswered([]);
    setInput("");
    setHintsUsed(0);
    setFeedback("idle");
    setPhase("play");
  }

  function record(status: Status) {
    setAnswered((list) => [...list, { entry: current, status }]);
  }

  function goNext() {
    if (index + 1 >= questions.length) {
      setPhase("result");
      return;
    }
    setIndex(index + 1);
    setInput("");
    setHintsUsed(0);
    setFeedback("idle");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!current) return;
    if (locked) {
      goNext();
      return;
    }
    if (!input.trim()) {
      inputRef.current?.focus();
      return;
    }
    if (isCorrectAnswer(input, current)) {
      record(hintsUsed > 0 ? "hinted" : "correct");
      setFeedback("correct");
    } else {
      setFeedback("wrong");
      inputRef.current?.select();
    }
  }

  function showHint() {
    if (!current || locked) return;
    if (hintsUsed < maxHints(current.word)) setHintsUsed(hintsUsed + 1);
    inputRef.current?.focus({ preventScroll: true });
  }

  function reveal() {
    if (!current || locked) return;
    record("revealed");
    setFeedback("revealed");
  }

  function skip() {
    if (!current || locked) return;
    record("skipped");
    goNext();
  }

  const score = answered.filter((item) => item.status === "correct" || item.status === "hinted").length;

  return (
    <section
      ref={rootRef}
      aria-label={`${grade}학년 초성 퀴즈`}
      className="scroll-mt-20 rounded-[28px] bg-white px-4 py-6 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8 sm:py-8"
      style={{ border: `2px solid ${theme.border}`, background: `linear-gradient(180deg, ${theme.soft} 0%, #ffffff 88px)` }}
    >
      {phase === "ready" ? (
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <span
            className="grid h-[72px] w-[72px] place-items-center rounded-[24px] bg-white text-[36px] leading-none"
            style={{ border: `2px solid ${theme.border}`, boxShadow: `0 4px 0 ${theme.border}` }}
            aria-hidden="true"
          >
            {theme.emoji}
          </span>
          <div>
            <h2 className="text-[22px] font-extrabold tracking-[-0.03em] text-[#121417]">
              {grade}학년 초성 퀴즈, 열 문제
            </h2>
            <p className="mt-2 text-[15px] leading-7 text-[#5c6675]">
              초성과 뜻을 보고 낱말을 맞혀 보세요. 막히면 힌트로 글자를 하나씩 열 수 있어요.
            </p>
          </div>
          <button
            type="button"
            onClick={start}
            className="h-16 w-full max-w-[360px] rounded-full text-[18px] font-extrabold text-white active:translate-y-[2px]"
            style={{ background: theme.accent, boxShadow: `0 4px 0 ${theme.deep}` }}
          >
            시작하기
          </button>
          <noscript>
            <p className="text-[14px] text-[#6b7280]">이 퀴즈는 브라우저의 자바스크립트가 켜져 있어야 합니다.</p>
          </noscript>
        </div>
      ) : null}

      {phase === "play" && current ? (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <div>
            <div className="flex items-center justify-between text-[14px] font-bold text-[#5c6675]">
              <span>
                {theme.emoji} {grade}학년
              </span>
              <span style={{ color: theme.text }}>
                {index + 1} / {questions.length}
              </span>
            </div>
            <ol className="mt-3 flex items-center justify-center gap-1.5" aria-label="진행 상황">
              {questions.map((item, position) => {
                const done = position < index || (position === index && locked);
                const currentDot = position === index;
                const good =
                  position < answered.length &&
                  (answered[position].status === "correct" || answered[position].status === "hinted");
                return (
                  <li key={item.word}>
                    <span
                      className={`block rounded-full transition-transform ${currentDot ? "h-3.5 w-3.5" : "h-2.5 w-2.5"}`}
                      style={{
                        background: done ? (good || (currentDot && feedback === "correct") ? theme.accent : "#cbd5e1") : currentDot ? theme.accent : theme.border,
                        boxShadow: currentDot ? `0 0 0 4px ${theme.soft}` : undefined,
                      }}
                      aria-current={currentDot ? "step" : undefined}
                    >
                      <span className="sr-only">
                        {position + 1}번{currentDot ? ", 지금 문제" : done ? ", 끝낸 문제" : ""}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div
            className={`flex flex-wrap items-center justify-center gap-2.5 py-2 ${
              feedback === "wrong" ? "chosung-shake" : feedback === "correct" ? "chosung-pop" : ""
            }`}
            aria-label={`초성 ${chosungLetters(current.word).join(" ")}`}
          >
            {chosungLetters(current.word).map((letter, position) => {
              const revealed = locked || position < hintsUsed;
              const char = Array.from(current.word)[position];
              const correctLook = feedback === "correct";
              return (
                <span
                  key={`${index}-${position}`}
                  className="grid h-[76px] w-[62px] place-items-center rounded-[22px] text-[36px] font-extrabold sm:h-[84px] sm:w-[70px] sm:text-[40px]"
                  style={
                    revealed
                      ? {
                          background: correctLook ? theme.accent : theme.accent,
                          color: "#fff",
                          border: `2px solid ${theme.deep}`,
                          boxShadow: `0 5px 0 ${theme.deep}`,
                        }
                      : {
                          background: "#fff",
                          color: theme.text,
                          border: `2px solid ${theme.border}`,
                          boxShadow: `0 5px 0 ${theme.border}`,
                        }
                  }
                >
                  {revealed ? char : letter}
                </span>
              );
            })}
          </div>

          <p
            className="rounded-[22px] bg-white px-4 py-3.5 text-center text-[16px] font-semibold leading-7 text-[#3f4754]"
            style={{ border: `1.5px solid ${theme.border}` }}
          >
            <span className="mr-1.5 text-[13px] font-extrabold" style={{ color: theme.text }}>
              뜻
            </span>
            {current.hint}
          </p>

          <label className="flex flex-col gap-2">
            <span className="text-[14px] font-bold text-[#5c6675]">정답을 써 보세요</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                if (feedback === "wrong") setFeedback("idle");
              }}
              disabled={locked}
              lang="ko"
              type="text"
              inputMode="text"
              enterKeyHint="done"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="여기에 낱말을 써요"
              className="h-16 w-full rounded-[22px] border-2 bg-white px-4 text-center text-[22px] font-bold text-[#121417] outline-none placeholder:text-[16px] placeholder:font-medium placeholder:text-[#b6bdc9] disabled:bg-[#fafafa]"
              style={{
                borderColor: feedback === "wrong" ? "#dc2626" : feedback === "correct" ? theme.accent : theme.border,
              }}
            />
          </label>

          <p role="status" aria-live="polite" className="min-h-[28px] text-center text-[16px] font-extrabold">
            {feedback === "wrong" ? <span className="text-[#b91c1c]">아쉬워요! 다시 한번 생각해 볼까요?</span> : null}
            {feedback === "correct" ? (
              <span style={{ color: theme.deep }}>
                정답이에요! <span className="text-[#121417]">{current.word}</span>
              </span>
            ) : null}
            {feedback === "revealed" ? (
              <span className="text-[#121417]">
                정답은 <span style={{ color: theme.text }}>{current.word}</span> 이에요.
              </span>
            ) : null}
          </p>

          {locked ? (
            <button
              ref={nextRef}
              type="submit"
              className="h-16 w-full rounded-full text-[18px] font-extrabold text-white active:translate-y-[2px]"
              style={{ background: theme.accent, boxShadow: `0 4px 0 ${theme.deep}` }}
            >
              {index + 1 >= questions.length ? "결과 보기" : "다음 문제"}
            </button>
          ) : (
            <>
              <button
                type="submit"
                className="h-16 w-full rounded-full text-[18px] font-extrabold text-white active:translate-y-[2px]"
                style={{ background: theme.accent, boxShadow: `0 4px 0 ${theme.deep}` }}
              >
                확인
              </button>
              <div className="grid grid-cols-3 gap-2">
                <SecondaryButton
                  theme={theme}
                  onClick={showHint}
                  disabled={hintsUsed >= maxHints(current.word)}
                  label={`힌트 ${hintsUsed}/${maxHints(current.word)}`}
                />
                <SecondaryButton theme={theme} onClick={reveal} label="정답 보기" />
                <SecondaryButton theme={theme} onClick={skip} label="넘어가기" />
              </div>
            </>
          )}
        </form>
      ) : null}

      {phase === "result" ? (
        <div className="flex flex-col gap-5">
          <div className="text-center">
            <p className="text-[28px] leading-none" aria-hidden="true">
              {score === QUESTIONS_PER_PLAY ? "😄" : score >= 8 ? "🌟" : score >= 5 ? "😊" : "💪"}
            </p>
            <p className="mt-2 text-[14px] font-bold text-[#5c6675]">
              {theme.emoji} {grade}학년 초성 퀴즈 결과
            </p>
            <p className="mt-1 text-[52px] font-extrabold leading-none tracking-[-0.04em]" style={{ color: theme.accent }}>
              {score}
              <span className="text-[24px] text-[#8b93a1]"> / {answered.length}</span>
            </p>
            <p className="mt-3 text-[16px] font-bold text-[#121417]">{praise(score)}</p>
          </div>

          <QuizShareButton
            text={challengeText(`${theme.emoji} ${grade}학년 초성 퀴즈`, score, answered.length)}
            color={theme.accent}
            deep={theme.accent}
          />

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={start}
              className="h-16 w-full rounded-full text-[18px] font-extrabold text-white active:translate-y-[2px]"
              style={{ background: theme.accent, boxShadow: `0 4px 0 ${theme.deep}` }}
            >
              다시 도전하기
            </button>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href={CHOSUNG_HUB_PATH}
                className="grid h-14 place-items-center rounded-[22px] text-[15px] font-extrabold"
                style={{ background: theme.soft, color: theme.text, border: `1.5px solid ${theme.border}` }}
              >
                다른 학년 고르기
              </Link>
              {grade < 6 ? (
                <Link
                  href={gradePath((grade + 1) as Grade)}
                  className="grid h-14 place-items-center rounded-[22px] text-[15px] font-extrabold"
                  style={{
                    background: GRADE_THEME[(grade + 1) as Grade].soft,
                    color: GRADE_THEME[(grade + 1) as Grade].text,
                    border: `1.5px solid ${GRADE_THEME[(grade + 1) as Grade].border}`,
                  }}
                >
                  {grade + 1}학년 {GRADE_THEME[(grade + 1) as Grade].emoji}
                </Link>
              ) : (
                <Link
                  href={gradePath(5)}
                  className="grid h-14 place-items-center rounded-[22px] text-[15px] font-extrabold"
                  style={{
                    background: GRADE_THEME[5].soft,
                    color: GRADE_THEME[5].text,
                    border: `1.5px solid ${GRADE_THEME[5].border}`,
                  }}
                >
                  5학년 {GRADE_THEME[5].emoji}
                </Link>
              )}
            </div>
          </div>

          <QuizResultMore quizId="chosung-quiz" band={grade} />

          <ol className="border-t" style={{ borderColor: theme.border }}>
            {answered.map(({ entry, status }, position) => {
              const good = status === "correct" || status === "hinted";
              return (
                <li key={entry.word} className="flex items-start gap-3 border-b py-3" style={{ borderColor: theme.border }}>
                  <span className="mt-0.5 w-5 shrink-0 text-right text-[13px] font-bold text-[#8b93a1]">
                    {position + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-[17px] font-extrabold tracking-[-0.03em] text-[#121417]">{entry.word}</span>
                      <span className="text-[13px] font-bold tracking-[0.1em]" style={{ color: theme.text }}>
                        {chosungLetters(entry.word).join("")}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-[#6b7280]">{entry.hint}</span>
                  </span>
                  <span
                    className="mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[12px] font-extrabold"
                    style={
                      good
                        ? { background: theme.soft, color: theme.deep }
                        : { background: "#f1f5f9", color: "#475569" }
                    }
                  >
                    {STATUS_LABEL[status]}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}
    </section>
  );
}

function SecondaryButton({
  label,
  onClick,
  disabled,
  theme,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  theme: { border: string; text: string; soft: string };
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-14 rounded-[22px] bg-white px-1 text-[15px] font-extrabold disabled:opacity-40"
      style={{ border: `2px solid ${theme.border}`, color: theme.text, background: theme.soft }}
    >
      {label}
    </button>
  );
}
