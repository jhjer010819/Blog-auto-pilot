"use client";

import { useState } from "react";

/**
 * 결과 화면의 "친구한테 도전장 보내기". 폰은 기본 공유 창(카톡 등), PC는 문구와 주소를 복사한다.
 * 주소는 지금 보고 있는 단계 페이지라, 받은 사람은 같은 단계 1번 문제부터 바로 시작한다.
 */
export function QuizShareButton({
  text,
  deep,
}: {
  /** "🔤 영단어 퀴즈 초급 10문제 중 8개 맞혔어요! 너도 풀어 봐" */
  text: string;
  /** 지금은 쓰지 않지만 퀴즈마다 색을 맞출 때를 위해 받아 둔다. */
  color?: string;
  deep: string;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}`;
    const track = (method: string) => {
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtag === "function") gtag("event", "share", { method, content_type: "quiz_result", item_id: window.location.pathname });
    };
    if (navigator.share) {
      try {
        await navigator.share({ text: `${text} 👉`, url });
        track("share_sheet");
        return;
      } catch (error) {
        // 사용자가 공유 창을 닫은 경우는 그대로 끝낸다.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} 👉 ${url}`);
      setCopied(true);
      track("copy");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("아래 문구를 복사해서 보내 주세요.", `${text} 👉 ${url}`);
    }
  }

  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={share}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#fee500] text-[17px] font-extrabold text-[#191600] active:translate-y-[2px]"
        style={{ boxShadow: "0 4px 0 #d8c300" }}
      >
        <span aria-hidden="true">💬</span> 친구한테 도전장 보내기
      </button>
      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "복사했어요" : ""}
      </p>
      {copied ? (
        <p className="text-[13px] font-semibold" style={{ color: deep }}>
          복사했어요! 카톡 창에 붙여 넣어 보내 주세요.
        </p>
      ) : null}
    </div>
  );
}

/** 점수에 맞춘 도전장 문구. */
export function challengeText(label: string, score: number, total: number) {
  if (score === total) return `${label} ${total}문제 다 맞혔어요! 너도 만점 도전해 봐`;
  if (score < total / 2) return `${label} 풀어 봤는데 꽤 어려워요! ${total}문제 중 몇 개 맞힐 수 있는지 너도 도전해 봐`;
  return `${label} ${total}문제 중 ${score}개 맞혔어요! 너도 풀어 봐`;
}
