import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { serializeJsonLd, SITE_ALTERNATE_NAME, SITE_NAME, SITE_URL } from "@/lib/site";
import { ToolRelatedFooter } from "./tool-related-footer";

export type FaqItem = { question: string; answer: string };
export type RelatedLink = { href: string; title: string; external?: boolean };
export type Crumb = { name: string; path: string };

export const TOOLS_SECTION: Crumb = { name: "툴", path: "/tools/" };
export const QUIZ_SECTION: Crumb = { name: "퀴즈", path: "/quiz/" };

export function toolJsonLd({
  name,
  description,
  path,
  faqs,
  parents = [],
  section = TOOLS_SECTION,
}: {
  name: string;
  description: string;
  path: string;
  faqs: FaqItem[];
  parents?: Crumb[];
  section?: Crumb;
}) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name,
        url,
        description,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        inLanguage: "ko-KR",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
        publisher: { "@type": "Organization", name: SITE_NAME, alternateName: SITE_ALTERNATE_NAME, url: `${SITE_URL}/` },
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "홈", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: section.name, item: `${SITE_URL}${section.path}` },
          ...parents.map((crumb, index) => ({
            "@type": "ListItem",
            position: 3 + index,
            name: crumb.name,
            item: `${SITE_URL}${crumb.path}`,
          })),
          { "@type": "ListItem", position: 3 + parents.length, name, item: url },
        ],
      },
    ],
  };
}

export function ToolShell({
  name,
  description,
  path,
  accent,
  kicker,
  faqs,
  sources,
  toolId,
  children,
  explanation,
  example,
  explanationTitle = "이 계산기가 하는 일",
  exampleTitle = "계산 예시",
  parents = [],
  section = TOOLS_SECTION,
  hideHeader = false,
  omitHeader = false,
  afterRelated,
  jsonLdFaqs,
  hideRelatedPosts = false,
}: {
  name: string;
  description: string;
  path: string;
  accent: string;
  kicker?: string;
  faqs: FaqItem[];
  sources: RelatedLink[];
  toolId: string;
  children: ReactNode;
  explanation?: ReactNode;
  example?: ReactNode;
  explanationTitle?: string;
  exampleTitle?: string;
  parents?: Crumb[];
  section?: Crumb;
  /** 머리 카드를 화면에서 감춘다. 제목(h1)은 검색엔진·화면 읽기용으로 남긴다. */
  hideHeader?: boolean;
  /** 머리 카드를 그리지 않는다. 제목(h1)은 본문 쪽에서 직접 둔다. */
  omitHeader?: boolean;
  /** 관련 링크 다음에 붙는 낮은 주목도의 안내. */
  afterRelated?: ReactNode;
  /** 화면에 보이는 FAQ와 구조화 데이터가 다를 때 쓴다. 없으면 faqs를 그대로 쓴다. */
  jsonLdFaqs?: FaqItem[];
  /** 관련 글은 빼고 다른 퀴즈만 보여 준다. */
  hideRelatedPosts?: boolean;
}) {
  const jsonLd = toolJsonLd({ name, description, path, faqs: jsonLdFaqs ?? faqs, parents, section });
  /** 퀴즈 페이지는 제목 아래 한 줄 설명을 화면에 두지 않는다. 메타·구조화 데이터의 description은 그대로다. */
  const hideDescription = path === "/quiz/" || path.startsWith("/quiz/");

  return (
    <main className="flex-1 bg-[#f4f7fb]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <div className="mx-auto flex w-full max-w-[800px] flex-col gap-4 px-4 py-6 sm:px-6 sm:py-10">
        <nav aria-label="빵 부스러기" className="px-1 text-[13px] text-[#6b7280]">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="font-semibold hover:text-[#0b8ec8]">
                홈
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={section.path} className="font-semibold hover:text-[#0b8ec8]">
                {section.name}
              </Link>
            </li>
            {parents.map((crumb) => (
              <Fragment key={crumb.path}>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={crumb.path} className="font-semibold hover:text-[#0b8ec8]">
                    {crumb.name}
                  </Link>
                </li>
              </Fragment>
            ))}
            <li aria-hidden="true">/</li>
            <li className="font-semibold text-[#121417]">{name}</li>
          </ol>
        </nav>

        {omitHeader ? null : hideHeader ? (
          <h1 className="sr-only">{name}</h1>
        ) : (
          <header className="overflow-hidden rounded-[22px] border border-[#e8edf3] bg-white shadow-[0_10px_32px_rgba(18,20,23,0.05)]">
            <div className="h-[5px]" style={{ background: accent }} />
            <div className="px-5 py-6 sm:px-8 sm:py-8">
              {kicker ? (
                <p className="text-[14px] font-bold" style={{ color: accent }}>
                  {kicker}
                </p>
              ) : null}
              <h1
                className={`${kicker ? "mt-2 " : ""}text-[1.55rem] font-extrabold leading-[1.35] tracking-[-0.03em] text-[#121417] sm:text-[2rem]`}
              >
                {name}
              </h1>
              {hideDescription ? null : <p className="mt-3 text-[15px] leading-7 text-[#5c6675]">{description}</p>}
            </div>
          </header>
        )}

        {children}

        {explanation ? <Section title={explanationTitle}>{explanation}</Section> : null}
        {example ? <Section title={exampleTitle}>{example}</Section> : null}

        {faqs.length > 0 ? (
          <Section title="자주 묻는 질문">
            <dl className="flex flex-col gap-5">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">{faq.question}</dt>
                  <dd className="mt-1.5 text-[15px] leading-7 text-[#3f4754]">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </Section>
        ) : null}

        {sources.length > 0 ? (
          <Section title="출처">
            <ul className="flex flex-col gap-2">
              {sources.map((link) => (
                <li key={link.href}>
                  <SourceLink link={link} />
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        <ToolRelatedFooter toolId={toolId} hidePosts={hideRelatedPosts} />
        {afterRelated}
      </div>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[22px] border border-[#e8edf3] bg-white px-5 py-6 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8 sm:py-8">
      <h2 className="text-[18px] font-extrabold tracking-[-0.03em] text-[#121417] sm:text-[20px]">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-7 text-[#3f4754]">{children}</div>
    </section>
  );
}

function SourceLink({ link }: { link: RelatedLink }) {
  const className = "font-semibold text-[#0b8ec8] underline-offset-2 hover:underline";
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        {link.title}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className}>
      {link.title}
    </Link>
  );
}
