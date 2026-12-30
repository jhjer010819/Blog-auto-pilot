import Link from "next/link";
import { otherQuizzesFor, quizPlayHref, type QuizBand } from "@/lib/quiz-nav";
import { MediaImage } from "./media-image";

export function QuizResultMore({ quizId, band }: { quizId: string; band: QuizBand }) {
  const quizzes = otherQuizzesFor(quizId);
  if (quizzes.length === 0) return null;

  return (
    <nav aria-label="다른 퀴즈" className="rounded-[22px] bg-[#f8fafc] px-3 py-3">
      <h2 className="px-1 text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">다른 퀴즈</h2>
      <ul className="mt-1">
        {quizzes.map((quiz) => {
          const thumb = quiz.thumb ?? quiz.image;
          return (
            <li key={quiz.id}>
              <Link href={quizPlayHref(quiz, band)} className="flex items-center gap-3 border-b border-[#e8edf3] py-3 last:border-b-0">
                {thumb ? (
                  <MediaImage src={thumb} alt="" className="h-11 w-11 shrink-0 rounded-md object-cover" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-11 w-11 shrink-0 rounded-md"
                    style={{ background: quiz.theme.soft, border: `1px solid ${quiz.theme.border}` }}
                  />
                )}
                <span className="min-w-0 flex-1 truncate text-[15px] font-bold tracking-[-0.03em] text-[#121417]">
                  {quiz.name}
                </span>
                <span aria-hidden="true" className="shrink-0 text-[16px] font-semibold text-[#c5cdd6]">
                  ›
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 px-1">
        <Link href="/quiz/" className="text-[14px] font-bold text-[#0b8ec8]">
          퀴즈 전체 보기 →
        </Link>
      </p>
    </nav>
  );
}
