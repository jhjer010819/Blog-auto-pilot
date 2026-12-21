import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostBrowser } from "@/components/post-browser";
import { categoriesInUse, categoryFromSlug, categorySlug, MIN_INDEXED_CATEGORY_POSTS } from "@/lib/categories";
import { pageUrl, categoryPath } from "@/lib/paths";
import { getExternalPosts } from "@/lib/external-posts";
import { getPosts } from "@/lib/posts";
import { pageOpenGraph } from "@/lib/site";

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return categoriesInUse(getPosts()).map((category) => ({ category: categorySlug(category) }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const name = categoryFromSlug(slug);
  if (!name) return { title: "없는 분류" };
  const description = `${name} 글을 모았습니다.`;
  const canonical = pageUrl(categoryPath(slug));
  const count = getPosts().filter((post) => post.category === name).length;
  return {
    title: name,
    description,
    alternates: { canonical },
    ...(count < MIN_INDEXED_CATEGORY_POSTS ? { robots: { index: false, follow: true } } : {}),
    openGraph: pageOpenGraph({ title: name, description, url: canonical }),
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: slug } = await params;
  const name = categoryFromSlug(slug);
  if (!name) notFound();
  const posts = getPosts().filter((post) => post.category === name);

  return (
    <main className="flex-1 bg-[#f4f7fb]">
      <PostBrowser
        title={name}
        lede={`${name} 글`}
        posts={posts}
        externals={getExternalPosts().filter((ext) => ext.category === name)}
        active={name}
      />
    </main>
  );
}
