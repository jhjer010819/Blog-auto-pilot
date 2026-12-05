import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RedirectStub, redirectMetadata } from "@/components/redirect-stub";
import { GRADES, gradeFromSlug, gradePath, gradeSlug } from "@/lib/chosung-words";

export const dynamicParams = false;

export function generateStaticParams() {
  return GRADES.map((grade) => ({ grade: gradeSlug(grade) }));
}

type Props = { params: Promise<{ grade: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const grade = gradeFromSlug((await params).grade);
  if (!grade) return {};
  return redirectMetadata(`초등 ${grade}학년 초성 퀴즈 (새 주소로 이동)`, gradePath(grade));
}

export default async function LegacyChosungGradePage({ params }: Props) {
  const grade = gradeFromSlug((await params).grade);
  if (!grade) notFound();
  return <RedirectStub to={gradePath(grade)} label={`초등 ${grade}학년 초성 퀴즈`} />;
}
