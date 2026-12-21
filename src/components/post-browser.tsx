import Link from "next/link";
import { categoriesInUse, categorySlug } from "@/lib/categories";
import { formatPublishedDate } from "@/lib/format";
import { categoryPath, postPath } from "@/lib/paths";
import { EXTERNAL_SOURCE_LABEL, type ExternalPost } from "@/lib/external-posts";
import { getPosts, type Post } from "@/lib/posts";
import { MediaImage } from "./media-image";
import { PostThumb } from "./post-thumb";

export function PostBrowser({
  title,
  lede,
  posts,
  externals = [],
  active,
}: {
  title: string;
  lede: string;
  posts: Post[];
  /** 목록에만 섞어 보여 주는 다른 블로그 글. 누르면 그 블로그로 간다. */
  externals?: ExternalPost[];
  active?: string;
}) {
  const categories = categoriesInUse(getPosts());
  type Item = { kind: "post"; date: string; post: Post } | { kind: "external"; date: string; ext: ExternalPost };
  const items: Item[] = [
    ...posts.map((post) => ({ kind: "post" as const, date: post.date, post })),
    ...externals.map((ext) => ({ kind: "external" as const, date: ext.date, ext })),
  ].sort((a, b) => b.date.slice(0, 10).localeCompare(a.date.slice(0, 10)));
  const cardClass =
    "flex items-center gap-3 rounded-[18px] border border-[#e8edf3] bg-white p-2.5 shadow-[0_6px_20px_rgba(18,20,23,0.04)] transition duration-200 hover:-translate-y-0.5 sm:gap-4 sm:p-3";
  const thumbClass = "h-[84px] w-[112px] shrink-0 rounded-xl sm:h-[96px] sm:w-[132px]";

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="text-[1.7rem] font-extrabold tracking-[-0.04em] text-[#121417] sm:text-[2rem]">
        {title}
      </h1>
      <p className="mt-2 text-[14px] leading-6 text-[#6b7280]">{lede}</p>
      {categories.length > 0 ? (
        <div className="mt-5 flex flex-wrap gap-2" role="navigation" aria-label="분류">
          <FilterChip href="/blog/" active={!active}>
            전체
          </FilterChip>
          {categories.map((category) => (
            <FilterChip
              key={category}
              href={categoryPath(categorySlug(category))}
              active={active === category}
            >
              {category}
            </FilterChip>
          ))}
        </div>
      ) : null}
      {items.length === 0 ? (
        <div className="mt-6 rounded-[22px] border border-[#e8edf3] bg-white px-6 py-12 text-center">
          <p className="text-[17px] font-extrabold text-[#121417]">아직 올라온 글이 없습니다</p>
          <p className="mt-2 text-[14px] leading-6 text-[#6b7280]">
            글이 준비되는 동안 마이멜로 툴을 둘러보세요.
          </p>
          <Link href="/tools/" className="mt-4 inline-flex text-[14px] font-bold text-[#0b8ec8]">
            툴 보러 가기 →
          </Link>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {items.map((item, index) =>
            item.kind === "external" ? (
              <li key={item.ext.id}>
                <a href={item.ext.url} target="_blank" rel="noopener" className={cardClass}>
                  {item.ext.thumbnail ? (
                    <MediaImage
                      src={item.ext.thumbnail}
                      alt={item.ext.thumbnailAlt}
                      loading={index === 0 ? "eager" : "lazy"}
                      className={`object-cover ${thumbClass}`}
                    />
                  ) : null}
                  <span className="min-w-0 flex-1 py-1">
                    <span className="text-[12px] font-bold text-[#0b8ec8]">{item.ext.category}</span>
                    <span className="ml-1.5 rounded-full bg-[#e8f8ee] px-2 py-0.5 text-[11px] font-extrabold text-[#03a94d]">
                      {EXTERNAL_SOURCE_LABEL[item.ext.source]} ↗
                    </span>
                    <span className="mt-1 block text-[16px] font-bold leading-snug tracking-[-0.03em] text-[#121417]">
                      {item.ext.title}
                    </span>
                    <time dateTime={item.ext.date} className="mt-1.5 block text-[12px] text-[#8b93a1]">
                      {formatPublishedDate(item.ext.date)}
                    </time>
                  </span>
                </a>
              </li>
            ) : (
            <li key={item.post.slug}>
              <Link href={postPath(item.post.slug)} className={cardClass}>
                <PostThumb post={item.post} eager={index === 0} className={thumbClass} />
                <span className="min-w-0 flex-1 py-1">
                  <span className="text-[12px] font-bold text-[#0b8ec8]">{item.post.category}</span>
                  <span className="mt-1 block text-[16px] font-bold leading-snug tracking-[-0.03em] text-[#121417]">
                    {item.post.title}
                  </span>
                  <time dateTime={item.post.date} className="mt-1.5 block text-[12px] text-[#8b93a1]">
                    {formatPublishedDate(item.post.date)}
                  </time>
                </span>
              </Link>
            </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-3 py-1.5 text-[13px] font-bold ${
        active ? "bg-[#121417] text-white" : "bg-white text-[#3f4754] ring-1 ring-[#e6ebf2] hover:text-[#0b8ec8]"
      }`}
    >
      {children}
    </Link>
  );
}
