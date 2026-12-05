import Link from "next/link";
import { quizLevels } from "@/lib/quiz-levels";
import type { Tool } from "@/lib/tools";
import { MediaImage } from "./media-image";

export function QuizCard({ quiz, eager = false }: { quiz: Tool; eager?: boolean }) {
  const levels = quizLevels(quiz.id);
  return (
    <article
      className="flex h-full flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_8px_28px_rgba(18,20,23,0.04)]"
      style={{ border: `1.5px solid ${quiz.theme.border}` }}
    >
      <Link href={quiz.href ?? "/quiz/"} className="block">
        {quiz.image ? (
          <MediaImage
            src={quiz.image}
            alt={quiz.imageAlt}
            loading={eager ? "eager" : "lazy"}
            className="aspect-[16/9] w-full object-cover"
          />
        ) : null}
        <span className="block px-5 pb-1 pt-4">
          <span className="block text-[18px] font-extrabold leading-snug tracking-[-0.03em] text-[#121417]">
            {quiz.name}
          </span>
          <span className="mt-1.5 block text-[14px] leading-6 text-[#5c6675]">{quiz.description}</span>
          <span className="mt-2 inline-block text-[14px] font-bold" style={{ color: quiz.theme.text }}>
            시작하기 →
          </span>
        </span>
      </Link>
      {levels.length > 0 ? (
        <nav aria-label={`${quiz.name} 단계`} className="px-5 pb-5 pt-3">
          <ul className="flex flex-wrap gap-2">
            {levels.map((level) => (
              <li key={level.href}>
                <Link
                  href={level.href}
                  className="grid h-11 min-w-[56px] place-items-center rounded-full px-3.5 text-[14px] font-bold"
                  style={{ background: level.soft, border: `1.5px solid ${level.border}`, color: level.text }}
                >
                  {level.emoji} {level.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </article>
  );
}
