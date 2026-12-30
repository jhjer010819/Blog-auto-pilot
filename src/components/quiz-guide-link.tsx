import Link from "next/link";

/** 퀴즈 첫 화면 맨 아래의 작은 안내 링크. 단계 고르기와 다른 퀴즈보다 눈에 덜 띄게 둔다. */
export function QuizGuideLink({ href, label }: { href: string; label: string }) {
  return (
    <p className="px-1 text-center text-[13px] leading-6 text-[#9ca3af]">
      <Link href={href} className="underline-offset-2 hover:text-[#6b7280] hover:underline">
        {label}
      </Link>
    </p>
  );
}

export function quizGuideLabel(quizName: string) {
  return `${quizName} 가이드 (부모님용)`;
}
