import Link from "next/link";
import { homePosts } from "@/lib/home";
import type { Post } from "@/lib/posts";
import { SITE_NAME } from "@/lib/site";
import { homeQuizzes } from "@/lib/quiz-nav";
import { FEATURED_TOOLS, HOME_TOOLS, isExternalTool, QUIZZES, type Tool } from "@/lib/tools";
import { HomeToolCarousel } from "./home-tool-carousel";
import { MediaImage } from "./media-image";
import { PostRow } from "./post-row";
import { ToolRow } from "./tool-row";

export function HomeSections({ posts }: { posts: Post[] }) {
  const latest = homePosts(posts);

  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 py-4 sm:gap-7 sm:px-6 sm:py-6">
      <h1 className="sr-only">{SITE_NAME}</h1>
      <FeaturedCarousel />
      <ToolList />
      <QuizList />
      <LatestSection posts={latest} />
    </div>
  );
}

function FeaturedCarousel() {
  return (
    <section aria-labelledby="featured-tool-heading">
      <h2 id="featured-tool-heading" className="sr-only">
        오늘의 추천 툴
      </h2>
      <HomeToolCarousel labels={FEATURED_TOOLS.map((tool) => tool.name)}>
        {FEATURED_TOOLS.map((tool, index) => (
          <div
            key={tool.id}
            data-carousel-slide
            className="w-[min(100%-1.15rem,32.5rem)] shrink-0 snap-start pr-3 sm:pr-4"
          >
            <FeaturedSlide tool={tool} eager={index === 0} />
          </div>
        ))}
      </HomeToolCarousel>
    </section>
  );
}

function FeaturedSlide({ tool, eager }: { tool: Tool; eager?: boolean }) {
  const body = (
    <>
      <div className="flex items-center gap-2 px-4 pt-3 sm:px-5 sm:pt-3.5">
        <span className="rounded-full bg-[#0b8ec8] px-2 py-0.5 text-[11px] font-extrabold tracking-[0.08em] text-white">
          HOT
        </span>
        <span className="text-[15px] font-extrabold tracking-[-0.03em] text-[#121417]">오늘의 추천 툴</span>
      </div>
      {tool.image ? (
        <MediaImage
          src={tool.image}
          alt={tool.imageAlt}
          loading={eager ? "eager" : "lazy"}
          className="mt-2.5 h-[158px] w-full object-cover sm:h-[170px]"
        />
      ) : null}
      <span className="block px-4 pb-3.5 pt-3 sm:px-5 sm:pb-4">
        <span className="block truncate text-[17px] font-extrabold leading-snug tracking-[-0.04em] text-[#121417] sm:text-[18px]">
          {tool.name}
        </span>
        <span className="mt-1 line-clamp-1 block text-[13px] leading-5 text-[#5c6675] sm:text-[14px]">{tool.description}</span>
        <span className="mt-2 inline-block text-[13px] font-bold text-[#0b8ec8] sm:text-[14px]">바로 가기 →</span>
      </span>
    </>
  );

  const className =
    "block overflow-hidden rounded-[22px] border border-[#e8edf3] bg-white shadow-[0_10px_32px_rgba(18,20,23,0.05)] transition duration-200 hover:-translate-y-0.5";

  if (tool.live && tool.href) {
    if (isExternalTool(tool)) {
      return (
        <a href={tool.href} target="_blank" rel="noopener noreferrer" className={className}>
          {body}
        </a>
      );
    }
    return (
      <Link href={tool.href} className={className}>
        {body}
      </Link>
    );
  }

  return <div className={className}>{body}</div>;
}

function ToolList() {
  return (
    <section aria-labelledby="tools-heading">
      <div className="mb-1 flex items-end justify-between gap-3">
        <h2 id="tools-heading" className="text-[17px] font-extrabold tracking-[-0.04em] text-[#121417] sm:text-[18px]">
          툴
        </h2>
        <Link href="/tools/" className="text-[13px] font-bold text-[#0b8ec8]">
          전체 보기
        </Link>
      </div>
      <ul className="border-t border-[#e8edf3]">
        {HOME_TOOLS.map((tool) => (
          <li key={tool.id}>
            <ToolRow tool={tool} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function QuizList() {
  if (QUIZZES.length === 0) return null;
  return (
    <section aria-labelledby="quiz-heading">
      <div className="mb-1 flex items-end justify-between gap-3">
        <h2 id="quiz-heading" className="text-[17px] font-extrabold tracking-[-0.04em] text-[#121417] sm:text-[18px]">
          퀴즈
        </h2>
        <Link href="/quiz/" className="text-[13px] font-bold text-[#0b8ec8]">
          전체 보기
        </Link>
      </div>
      <ul className="border-t border-[#e8edf3]">
        {homeQuizzes().map((quiz) => (
          <li key={quiz.id}>
            <ToolRow tool={quiz} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function LatestSection({ posts }: { posts: Post[] }) {
  return (
    <section aria-labelledby="latest-heading">
      <div className="mb-1 flex items-end justify-between gap-3">
        <h2 id="latest-heading" className="text-[17px] font-extrabold tracking-[-0.04em] text-[#121417] sm:text-[18px]">
          최신 글
        </h2>
        <Link href="/blog/" className="text-[13px] font-bold text-[#0b8ec8]">
          전체 보기
        </Link>
      </div>
      {posts.length > 0 ? (
        <div className="border-t border-[#e8edf3]">
          {posts.map((post) => (
            <PostRow key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="border-t border-[#e8edf3] py-8 text-center">
          <p className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">글 준비중</p>
          <p className="mt-1 text-[13px] leading-5 text-[#6b7280]">새 글이 올라오면 이곳에 소개합니다.</p>
          <Link href="/tools/" className="mt-3 inline-flex text-[13px] font-bold text-[#0b8ec8]">
            툴 먼저 둘러보기 →
          </Link>
        </div>
      )}
    </section>
  );
}
