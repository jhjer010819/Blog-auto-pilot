"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { CHOICE_QUESTIONS_PER_PLAY, drawChoiceQuestions, itemKey, type DrawnQuestion } from "@/lib/quiz/engine";
import type { ChoiceItem, LevelId, QuizTheme } from "@/lib/quiz/types";
import { isTypedCorrect, typedHint } from "@/lib/quiz/typed";
import { QuizResultMore } from "./quiz-result-more";
import { challengeText, QuizShareButton } from "./quiz-share";

type Answered = { entry: DrawnQuestion; picked: string; correct: boolean };

const GAVE_UP = "모르겠어요";

export type LevelLinkInfo = { href: string; label: string; emoji: string };

/** 그림 문자만 있는 짧은 보기(🍎)는 아주 크게 보여 준다. */
function isPicture(text: string) {
  return /^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(text) && text.length <= 6;
}

function praise(score: number, total: number, masterName: string) {
  if (score === total) return `만점이에요! 진짜 ${masterName}예요 😄`;
  if (score >= total * 0.8) return "대단해요! 거의 다 맞혔어요.";
  if (score >= total * 0.5) return "잘했어요! 틀린 문제는 풀이를 다시 읽어 봐요.";
  return "괜찮아요. 풀이를 읽고 한 번 더 도전해 봐요!";
}

function resultEmoji(score: number, total: number) {
  return score === total ? "😄" : score >= total * 0.8 ? "🌟" : score >= total * 0.5 ? "😊" : "💪";
}

/** 연속 정답 수: 방금 푼 문제부터 거꾸로 센다. */
function streakOf(list: Answered[]) {
  let count = 0;
  for (let i = list.length - 1; i >= 0 && list[i].correct; i--) count++;
  return count;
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
  quizId,
  band,
  nextLevel,
  quick = false,
  typed = false,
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
  quizId: string;
  band: LevelId;
  nextLevel?: LevelLinkInfo;
  /** 시작 카드 없이 바로 1번 문제, 연속 정답 표시, 결과에서 ‘10문제 더’·‘틀린 문제만 다시’. */
  quick?: boolean;
  /** 보기 없이 답을 직접 쓴다. 한 번 틀리면 초성 힌트, 두 번째에 정답 공개. */
  typed?: boolean;
}) {
  const [phase, setPhase] = useState<"ready" | "play" | "result">("ready");
  const [retryRound, setRetryRound] = useState(false);
  const seenRef = useRef<Set<string>>(new Set());
  const skipScroll = useRef(false);
  const [questions, setQuestions] = useState<DrawnQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<Answered[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const firstOptionRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [typedText, setTypedText] = useState("");
  const [missed, setMissed] = useState(0);
  const firstRender = useRef(true);

  const current = questions[index];
  const locked = picked !== null;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (skipScroll.current) {
      skipScroll.current = false;
      return;
    }
    rootRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [phase]);

  useEffect(() => {
    if (phase !== "play") return;
    if (quick && index === 0 && !locked && answered.length === 0 && !retryRound) return;
    if (locked) nextRef.current?.focus({ preventScroll: true });
    else if (typed) inputRef.current?.focus({ preventScroll: true });
    else firstOptionRef.current?.focus({ preventScroll: true });
  }, [phase, index, locked, quick, answered.length, retryRound, typed]);

  function begin(next: DrawnQuestion[], retry = false) {
    for (const item of next) seenRef.current.add(itemKey(item));
    setQuestions(next);
    setRetryRound(retry);
    setIndex(0);
    setAnswered([]);
    setPicked(null);
    setTypedText("");
    setMissed(0);
    setPhase("play");
  }

  /** 이번 방문에서 아직 안 나온 문제부터 뽑는다. 모자라면 처음부터 다시 섞는다. */
  function start() {
    const fresh = items.filter((item) => !seenRef.current.has(itemKey(item)));
    if (fresh.length < CHOICE_QUESTIONS_PER_PLAY) {
      seenRef.current.clear();
      begin(drawChoiceQuestions(items));
      return;
    }
    begin(drawChoiceQuestions(fresh));
  }

  function retryWrong() {
    const wrong = answered.filter((item) => !item.correct).map((item) => item.entry);
    begin(drawChoiceQuestions(wrong, wrong.length), true);
  }

  useEffect(() => {
    if (!quick) return;
    skipScroll.current = true;
    start();
    // 첫 화면에서 한 번만 바로 시작한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function choose(option: string) {
    if (!current || locked) return;
    setPicked(option);
    setAnswered((list) => [...list, { entry: current, picked: option, correct: option === current.answer }]);
  }

  function lockTyped(value: string, correct: boolean) {
    if (!current) return;
    setPicked(value);
    setAnswered((list) => [...list, { entry: current, picked: value, correct }]);
  }

  function submitTyped(event: FormEvent) {
    event.preventDefault();
    if (!current || locked) return;
    const value = typedText.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    if (isTypedCorrect(value, current)) {
      lockTyped(value, true);
      return;
    }
    if (missed === 0) {
      setMissed(1);
      inputRef.current?.select();
      return;
    }
    lockTyped(value, false);
  }

  function goNext() {
    if (index + 1 >= questions.length) {
      setPhase("result");
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setTypedText("");
    setMissed(0);
  }

  const score = answered.filter((item) => item.correct).length;
  const wrongCount = answered.length - score;
  const lastCorrect = locked && Boolean(answered[answered.length - 1]?.correct);
  const streak = quick ? streakOf(answered) : 0;

  const actions = (
    <div className="flex flex-col gap-2">
      {quick && wrongCount > 0 ? (
        <button
          type="button"
          onClick={retryWrong}
          className="h-16 w-full rounded-full text-[18px] font-extrabold active:translate-y-[2px]"
          style={{ background: "#fff", color: theme.deep, border: `2px solid ${theme.accent}`, boxShadow: `0 4px 0 ${theme.border}` }}
        >
          틀린 문제만 다시 풀기 ({wrongCount})
        </button>
      ) : null}
      <button
        type="button"
        onClick={start}
        className="h-16 w-full rounded-full text-[18px] font-extrabold text-white active:translate-y-[2px]"
        style={{ background: theme.accent, boxShadow: `0 4px 0 ${theme.deep}` }}
      >
        {quick ? "새 문제 10개 더 풀기" : "다시 도전하기"}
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
  );

  return (
    <section
      ref={rootRef}
      aria-label={title}
      className="scroll-mt-20 rounded-[28px] bg-white px-4 py-6 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8 sm:py-8"
      style={{ border: `2px solid ${theme.border}`, background: `linear-gradient(180deg, ${theme.soft} 0%, #ffffff 88px)` }}
    >
      {phase === "ready" && quick ? <div className="min-h-[520px]" aria-hidden="true" /> : null}

      {phase === "ready" && !quick ? (
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <span
            className={`grid h-[72px] shrink-0 place-items-center rounded-[24px] bg-white leading-none ${
              [...levelEmoji].length > 1 ? "min-w-[72px] px-2 text-[20px] tracking-[-0.12em]" : "w-[72px] text-[36px]"
            }`}
            style={{ border: `2px solid ${theme.border}`, boxShadow: `0 4px 0 ${theme.border}` }}
            aria-hidden="true"
          >
            <span className="whitespace-nowrap">{levelEmoji}</span>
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
                {levelEmoji} {retryRound ? "틀린 문제 다시 풀기" : levelLabel}
              </span>
              {streak >= 3 ? (
                <span
                  key={streak}
                  className="chosung-pop rounded-full px-2.5 py-0.5 text-[13px] font-extrabold text-white"
                  style={{ background: theme.accent }}
                >
                  🔥 {streak}연속!
                </span>
              ) : null}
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

          {typed ? (
            <form onSubmit={submitTyped} className="flex flex-col gap-2.5" noValidate>
              {locked ? null : (
                <>
                  <div className="flex gap-2">
                    <input
                      ref={inputRef}
                      key={`${index}-${retryRound}`}
                      value={typedText}
                      onChange={(event) => setTypedText(event.target.value)}
                      aria-label="정답 쓰기"
                      placeholder="정답을 써 보세요"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      enterKeyHint="done"
                      className={`h-14 min-w-0 flex-1 rounded-[18px] bg-white px-4 text-[18px] font-bold text-[#121417] outline-none ${missed ? "chosung-shake" : ""}`}
                      style={{ border: `2px solid ${missed ? "#f87171" : theme.border}` }}
                    />
                    <button
                      type="submit"
                      className="h-14 shrink-0 rounded-[18px] px-5 text-[17px] font-extrabold text-white active:translate-y-[2px]"
                      style={{ background: theme.accent, boxShadow: `0 3px 0 ${theme.deep}` }}
                    >
                      확인
                    </button>
                  </div>
                  {missed ? (
                    <p className="text-center text-[15px] font-bold text-[#b91c1c]" role="status">
                      아쉬워요! 초성 힌트: <span style={{ color: theme.deep }}>{typedHint(current.answer)}</span>
                    </p>
                  ) : (
                    <p className="text-center text-[13px] text-[#8b93a1]">띄어쓰기는 상관없어요. 한 번 틀리면 초성 힌트가 나와요.</p>
                  )}
                  <button
                    type="button"
                    onClick={() => lockTyped(GAVE_UP, false)}
                    className="self-center px-3 py-1 text-[14px] font-bold underline underline-offset-4"
                    style={{ color: theme.text }}
                  >
                    {GAVE_UP} · 정답 보기
                  </button>
                </>
              )}
            </form>
          ) : (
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
          )}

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
              {resultEmoji(score, answered.length)}
            </p>
            <p className="mt-2 text-[14px] font-bold text-[#5c6675]">
              {levelEmoji} {title} {retryRound ? "틀린 문제 다시 풀기 " : ""}결과
            </p>
            <p className="mt-1 text-[52px] font-extrabold leading-none tracking-[-0.04em]" style={{ color: theme.accent }}>
              {score}
              <span className="text-[24px] text-[#8b93a1]"> / {answered.length}</span>
            </p>
            <p className="mt-3 text-[16px] font-bold text-[#121417]">{praise(score, answered.length, masterName)}</p>
          </div>

          {retryRound ? null : (
            <QuizShareButton
              text={challengeText(`${levelEmoji} ${title}`, score, answered.length)}
              color={theme.text}
              deep={theme.deep}
            />
          )}

          {actions}

          <QuizResultMore quizId={quizId} band={band} />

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
                    <span className="mt-0.5 block text-[13px] font-semibold text-[#b91c1c]">
                      {typed ? (choice === GAVE_UP ? "모르겠어요" : `내가 쓴 답: ${choice}`) : `내가 고른 답: ${choice}`}
                    </span>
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
        </div>
      ) : null}
    </section>
  );
}
