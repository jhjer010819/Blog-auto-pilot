import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RelatedLinks } from "@/components/related-links";
import { PostThumb } from "@/components/post-thumb";
import { categorySlug } from "@/lib/categories";
import { formatPublishedDate, seoulDateTime } from "@/lib/format";
import { hasRenderableImage } from "@/lib/home";
import { localImageSize } from "@/lib/image-size";
import { categoryPath, pageUrl, postPath } from "@/lib/paths";
import { getPost, getPosts, type Post } from "@/lib/posts";
import { isIndexablePost, relatedLinksFor } from "@/lib/topic";
import {
  absoluteUrl,
  AUTHOR,
  defaultOgImage,
  publisherOrganization,
  serializeJsonLd,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

function shareImage(post: Post) {
  if (!hasRenderableImage(post) || !post.thumbnail) return defaultOgImage;
  const size = localImageSize(post.thumbnail);
  return {
    url: post.thumbnail,
    alt: post.thumbnailAlt,
    ...(size ? { width: size.width, height: size.height } : {}),
  };
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "없는 글" };

  const published = seoulDateTime(post.date);
  const image = shareImage(post);
  const canonical = pageUrl(postPath(post.slug));

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical },
    ...(isIndexablePost(post) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "ko_KR",
      publishedTime: published,
      modifiedTime: published,
      section: post.category,
      images: [
        {
          url: image.url,
          alt: image.alt,
          ...(image.width && image.height ? { width: image.width, height: image.height } : {}),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const page = pageUrl(postPath(post.slug));
  const published = seoulDateTime(post.date);
  const image = shareImage(post);
  const related = relatedLinksFor(post);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: image.width
      ? {
          "@type": "ImageObject",
          url: absoluteUrl(image.url),
          width: image.width,
          height: image.height,
        }
      : absoluteUrl(image.url),
    datePublished: published,
    dateModified: published,
    author: {
      "@type": "Person",
      name: AUTHOR.name,
      url: `${SITE_URL}${AUTHOR.path}`,
    },
    publisher: publisherOrganization(),
    url: page,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": page,
    },
    articleSection: post.category,
    inLanguage: "ko-KR",
  };

  return (
    <main className="flex-1 bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <article className="mx-auto w-full max-w-[740px] px-5 pb-16 pt-7 sm:px-6 sm:pt-10">
        <Link href="/blog/" className="text-[14px] font-semibold text-[#6b7280] hover:text-[#121417]">
          ← 블로그
        </Link>
        <p className="mt-8">
          <Link href={categoryPath(categorySlug(post.category))} className="text-[14px] font-bold text-[#0b8ec8]">
            {post.category}
          </Link>
        </p>
        <h1 className="mt-2 text-[1.7rem] font-extrabold leading-[1.35] tracking-[-0.03em] text-[#121417] sm:text-[2rem]">
          {post.title}
        </h1>
        <p className="mt-3 text-[14px] text-[#8b93a1]">
          글{" "}
          <Link href={AUTHOR.path} className="font-semibold text-[#4b5563] hover:text-[#121417]">
            {AUTHOR.name}
          </Link>
          {" · "}발행일: <time dateTime={published}>{formatPublishedDate(post.date)}</time>
        </p>
        {hasRenderableImage(post) ? (
          <PostThumb post={post} eager alt={post.thumbnailAlt} className="mt-6 aspect-[16/9] w-full rounded-[18px]" />
        ) : null}
        <div className="post-body mt-8" dangerouslySetInnerHTML={{ __html: post.html }} />
        <aside className="mt-10 rounded-[18px] bg-[#f4f7fb] px-5 py-4 text-[14px] leading-[1.7] text-[#4b5563]">
          <p className="font-bold text-[#121417]">글쓴이 {AUTHOR.name}</p>
          <p className="mt-1">
            {AUTHOR.role}. 아이를 키우며 직접 찾아본 정보를 공식 자료와 함께 정리합니다.{" "}
            <Link href={AUTHOR.path} className="font-semibold text-[#0b8ec8]">
              소개 보기
            </Link>
          </p>
        </aside>
        {related.length > 0 ? (
          <div className="mt-8">
            <RelatedLinks links={related} />
          </div>
        ) : null}
      </article>
    </main>
  );
}
