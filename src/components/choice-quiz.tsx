"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CHOICE_QUESTIONS_PER_PLAY, drawChoiceQuestions, itemKey, type DrawnQuestion } from "@/lib/quiz/engine";
import type { ChoiceItem, QuizTheme } from "@/lib/quiz/types";

type Answered = { entry: DrawnQuestion; picked: string; correct: boolean };

export type LevelLinkInfo = { href: string; label: string; emoji: string };

/** 그림 문자만 있는 짧은 보기(🍎)는 아주 크게 보여 준다. */
function isPicture(text: string) {
  return /^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(text) && text.length <= 6;
}

function praise(score: number, masterName: string) {
  if (score === CHOICE_QUESTIONS_PER_PLAY) return `만점이에요! 진짜 ${masterName}예요 😄`;
  if (score >= 8) return "대단해요! 거의 다 맞혔어요.";
  if (score >= 5) return "잘했어요! 틀린 문제는 풀이를 다시 읽어 봐요.";
  return "괜찮아요. 풀이를 읽고 한 번 더 도전해 봐요!";
}

export function ChoiceQuiz({
  items,
  theme,
  title,
  levelLabel,
  levelEmoji,
  masterName,
  hubHref,
  hubLabel,
  nextLevel,
}: {
  items: ChoiceItem[];
  theme: QuizTheme;
  /** "속담 퀴즈 초급" */
  title: string;
  levelLabel: string;
  levelEmoji: string;
  masterName: string;
  hubHref: string;
  hubLabel: string;
  nextLevel?: LevelLinkInfo;
}) {
  const [phase, setPhase] = useState<"ready" | "play" | "result">("ready");
  const [questions, setQuestions] = useState<DrawnQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<Answered[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const firstOptionRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);

  const current = questions[index];
  const locked = picked !== null;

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
    else firstOptionRef.current?.focus({ preventScroll: true });
  }, [phase, index, locked]);

  function start() {
    setQuestions(drawChoiceQuestions(items));
    setIndex(0);
    setAnswered([]);
    setPicked(null);
    setPhase("play");
  }

  function choose(option: string) {
    if (!current || locked) return;
    setPicked(option);
    setAnswered((list) => [...list, { entry: current, picked: option, correct: option === current.answer }]);
  }

  function goNext() {
    if (index + 1 >= questions.length) {
      setPhase("result");
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  }

  const score = answered.filter((item) => item.correct).length;
  const lastCorrect = locked && picked === current?.answer;

  return (
    <section
      ref={rootRef}
      aria-label={title}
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
            {levelEmoji}
          </span>
          <div>
            <h2 className="text-[22px] font-extrabold tracking-[-0.03em] text-[#121417]">{title}, 열 문제</h2>
            <p className="mt-2 text-[15px] leading-7 text-[#5c6675]">
              문제를 읽고 알맞은 답을 눌러 보세요. 고르면 바로 정답과 풀이가 나와요.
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
        <div className="flex flex-col gap-4">
          <div>
            <div className="flex items-center justify-between text-[14px] font-bold text-[#5c6675]">
              <span>
                {levelEmoji} {levelLabel}
              </span>
              <span style={{ color: theme.text }}>
                {index + 1} / {questions.length}
              </span>
            </div>
            <ol className="mt-3 flex items-center justify-center gap-1.5" aria-label="진행 상황">
              {questions.map((item, position) => {
                const done = position < answered.length;
                const currentDot = position === index;
                const good = done && answered[position].correct;
                return (
                  <li key={itemKey(item)}>
                    <span
                      className={`block rounded-full ${currentDot ? "h-3.5 w-3.5" : "h-2.5 w-2.5"}`}
                      style={{
                        background: done ? (good ? theme.accent : "#cbd5e1") : currentDot ? theme.accent : theme.border,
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
            className={`rounded-[24px] bg-white px-4 py-4 text-center ${locked && !lastCorrect ? "chosung-shake" : lastCorrect ? "chosung-pop" : ""}`}
            style={{ border: `1.5px solid ${theme.border}` }}
          >
            <p className="text-[15px] font-bold leading-6 text-[#5c6675]">{current.q}</p>
            {current.show ? (
              isPicture(current.show) ? (
                <p className="mt-2 text-[72px] leading-none" role="img" aria-label="그림 문제">
                  {current.show}
                </p>
              ) : (
                <p className="mt-2 text-[19px] font-extrabold leading-8 tracking-[-0.02em] text-[#121417] sm:text-[21px]">
                  {current.show}
                </p>
              )
            ) : null}
          </div>

          <ul className="grid gap-2.5" aria-label="보기">
            {current.options.map((option, position) => {
              const isAnswer = option === current.answer;
              const isPicked = option === picked;
              let style: CSSProperties = {
                background: "#fff",
                border: `2px solid ${theme.border}`,
                color: "#121417",
                boxShadow: `0 3px 0 ${theme.border}`,
              };
              if (locked && isAnswer) {
                style = { background: theme.accent, border: `2px solid ${theme.deep}`, color: "#fff", boxShadow: `0 3px 0 ${theme.deep}` };
              } else if (locked && isPicked) {
                style = { background: "#fef2f2", border: "2px solid #dc2626", color: "#991b1b", boxShadow: "0 3px 0 #fecaca" };
              } else if (locked) {
                style = { ...style, opacity: 0.55 };
              }
              return (
                <li key={option}>
                  <button
                    ref={position === 0 ? firstOptionRef : undefined}
                    type="button"
                    onClick={() => choose(option)}
                    disabled={locked}
                    aria-pressed={isPicked}
                    className="flex min-h-[56px] w-full items-center gap-3 rounded-[20px] px-4 py-3 text-left text-[16px] font-bold leading-6 disabled:cursor-default"
                    style={style}
                  >
                    <span
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-extrabold"
                      style={
                        locked && (isAnswer || isPicked)
                          ? { background: "rgba(255,255,255,0.9)", color: isAnswer ? theme.deep : "#991b1b" }
                          : { background: theme.soft, color: theme.text }
                      }
                      aria-hidden="true"
                    >
                      {locked && isAnswer ? "✓" : locked && isPicked ? "✕" : position + 1}
                    </span>
                    <span className="min-w-0 flex-1">{option}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div role="status" aria-live="polite" className="min-h-[28px]">
            {locked ? (
              <div className="rounded-[20px] px-4 py-3" style={{ background: theme.soft }}>
                <p className="text-[16px] font-extrabold" style={{ color: lastCorrect ? theme.deep : "#b91c1c" }}>
                  {lastCorrect ? "정답이에요!" : `아쉬워요! 정답은 ‘${current.answer}’`}
                </p>
                <p className="mt-1 text-[15px] leading-7 text-[#3f4754]">{current.explain}</p>
              </div>
            ) : null}
          </div>

          {locked ? (
            <button
              ref={nextRef}
              type="button"
              onClick={goNext}
              className="h-16 w-full rounded-full text-[18px] font-extrabold text-white active:translate-y-[2px]"
              style={{ background: theme.accent, boxShadow: `0 4px 0 ${theme.deep}` }}
            >
              {index + 1 >= questions.length ? "결과 보기" : "다음 문제"}
            </button>
          ) : null}
        </div>
      ) : null}

      {phase === "result" ? (
        <div className="flex flex-col gap-5">
          <div className="text-center">
            <p className="text-[28px] leading-none" aria-hidden="true">
              {score === CHOICE_QUESTIONS_PER_PLAY ? "😄" : score >= 8 ? "🌟" : score >= 5 ? "😊" : "💪"}
            </p>
            <p className="mt-2 text-[14px] font-bold text-[#5c6675]">
              {levelEmoji} {title} 결과
            </p>
            <p className="mt-1 text-[52px] font-extrabold leading-none tracking-[-0.04em]" style={{ color: theme.accent }}>
              {score}
              <span className="text-[24px] text-[#8b93a1]"> / {answered.length}</span>
            </p>
            <p className="mt-3 text-[16px] font-bold text-[#121417]">{praise(score, masterName)}</p>
          </div>

          <ol className="border-t" style={{ borderColor: theme.border }}>
            {answered.map(({ entry, picked: choice, correct }, position) => (
              <li key={itemKey(entry)} className="flex items-start gap-3 border-b py-3" style={{ borderColor: theme.border }}>
                <span className="mt-0.5 w-5 shrink-0 text-right text-[13px] font-bold text-[#8b93a1]">{position + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] leading-5 text-[#6b7280]">
                    {entry.q}
                    {entry.show ? ` ${entry.show}` : ""}
                  </span>
                  <span className="mt-0.5 block text-[16px] font-extrabold tracking-[-0.02em] text-[#121417]">{entry.answer}</span>
                  {!correct ? (
                    <span className="mt-0.5 block text-[13px] font-semibold text-[#b91c1c]">내가 고른 답: {choice}</span>
                  ) : null}
                  <span className="mt-0.5 block text-[13px] leading-5 text-[#5c6675]">{entry.explain}</span>
                </span>
                <span
                  className="mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[12px] font-extrabold"
                  style={correct ? { background: theme.soft, color: theme.deep } : { background: "#f1f5f9", color: "#475569" }}
                >
                  {correct ? "정답" : "오답"}
                </span>
              </li>
            ))}
          </ol>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={start}
              className="h-16 w-full rounded-full text-[18px] font-extrabold text-white active:translate-y-[2px]"
              style={{ background: theme.accent, boxShadow: `0 4px 0 ${theme.deep}` }}
            >
              다시 도전하기
            </button>
            <div className={`grid gap-2 ${nextLevel ? "grid-cols-2" : "grid-cols-1"}`}>
              <Link
                href={hubHref}
                className="grid h-14 place-items-center rounded-[22px] text-[15px] font-extrabold"
                style={{ background: theme.soft, color: theme.text, border: `1.5px solid ${theme.border}` }}
              >
                {hubLabel}
              </Link>
              {nextLevel ? (
                <Link
                  href={nextLevel.href}
                  className="grid h-14 place-items-center rounded-[22px] text-[15px] font-extrabold"
                  style={{ background: theme.soft, color: theme.text, border: `1.5px solid ${theme.border}` }}
                >
                  {nextLevel.label} 도전 {nextLevel.emoji}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
