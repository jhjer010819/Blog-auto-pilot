import type { Metadata } from "next";
import { PostBrowser } from "@/components/post-browser";
import { getListedPosts } from "@/lib/topic";
import { serializeJsonLd, SITE_NAME, SITE_URL } from "@/lib/site";
import { postPath } from "@/lib/paths";

const title = "블로그";
const description = "초등·육아와 아이 일상에 도움이 되는 안내를 모았습니다.";
const canonical = `${SITE_URL}/blog/`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical },
};

export default function BlogPage() {
  const posts = getListedPosts();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${SITE_NAME} 블로그`,
    url: canonical,
    inLanguage: "ko-KR",
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      datePublished: post.date,
      url: `${SITE_URL}${postPath(post.slug)}`,
    })),
  };

  return (
    <main className="flex-1 bg-[#f4f7fb]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <PostBrowser title="블로그" lede={description} posts={posts} />
    </main>
  );
}
