import type { Metadata } from "next";
import { QUIZ_PUBLIC } from "@/lib/features";

/** 퀴즈를 끈 동안에는 모든 퀴즈 페이지에 noindex를 붙인다. 페이지 자체는 주소로 열린다. */
export const metadata: Metadata = QUIZ_PUBLIC ? {} : { robots: { index: false, follow: true } };

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return children;
}
