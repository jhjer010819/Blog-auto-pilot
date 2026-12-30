import type { Metadata } from "next";
import { QuizCard } from "@/components/quiz-card";
import { pageUrl } from "@/lib/paths";
import { absoluteUrl, pageOpenGraph, pageTwitter, serializeJsonLd, SITE_NAME, SITE_URL } from "@/lib/site";
import { QUIZZES } from "@/lib/tools";

const title = "초등 퀴즈 모음 (영단어·넌센스·속담·초성·수도·포켓몬)";
const ogTitle = "초등 퀴즈 모음";
const ogImage = { url: "/images/quiz-og.png", width: 1200, height: 630, alt: "마이멜로 초등 퀴즈 모음" };
const description =
  "초등학생이 가볍게 풀어 보는 마이멜로 퀴즈 모음입니다. 초성, 속담, 사자성어, 맞춤법, 영단어, 넌센스, 사마귀 과학, 세계 나라·수도, 포켓몬 퀴즈를 학년과 단계에 맞춰 한 판에 열 문제씩 풀 수 있어요.";
const canonical = pageUrl("/quiz/");

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: pageOpenGraph({ title: ogTitle, description, url: canonical, image: ogImage }),
  twitter: pageTwitter({ title: ogTitle, description, image: ogImage }),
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
