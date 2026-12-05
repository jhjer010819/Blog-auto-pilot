import type { Metadata } from "next";
import { QuizCard } from "@/components/quiz-card";
import { pageUrl } from "@/lib/paths";
import { absoluteUrl, serializeJsonLd, SITE_NAME, SITE_URL } from "@/lib/site";
import { QUIZZES } from "@/lib/tools";

const title = "퀴즈";
const description =
  "초등학생이 가볍게 풀어 보는 마이멜로 퀴즈 모음입니다. 학년을 골라 한 판에 열 문제씩, 힌트를 써 가며 풀 수 있어요.";
const canonical = pageUrl("/quiz/");

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: `${title} · ${SITE_NAME}`,
      url: canonical,
      description,
      inLanguage: "ko-KR",
      mainEntity: {
        "@type": "ItemList",
        itemListElement: QUIZZES.map((quiz, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: quiz.name,
          url: absoluteUrl(quiz.href ?? "/quiz/"),
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "퀴즈", item: canonical },
      ],
    },
  ],
};

export default function QuizIndexPage() {
  return (
    <main className="flex-1 bg-[#f4f7fb]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="text-[1.7rem] font-extrabold tracking-[-0.04em] text-[#121417] sm:text-[2rem]">퀴즈</h1>
        <p className="mt-2 max-w-[560px] text-[15px] leading-7 text-[#5c6675]">{description}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUIZZES.map((quiz, index) => (
            <li key={quiz.id}>
              <QuizCard quiz={quiz} eager={index < 2} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
