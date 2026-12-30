import type { MetadataRoute } from "next";
import { categorySlug, indexedCategories } from "@/lib/categories";
import { getPosts } from "@/lib/posts";
import { getIndexablePosts } from "@/lib/topic";
import { CHOSUNG_GUIDE_PATH, CHOSUNG_HUB_PATH, GRADES, gradePath } from "@/lib/chosung-words";
import { SITE_URL } from "@/lib/site";
import { TOOL_INTROS } from "@/lib/tool-intros";
import { CHOICE_QUIZZES, LEVEL_IDS, levelPath, quizGuidePath, quizHubPath } from "@/lib/quiz";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const newest = posts[0]?.date;

  return [
    { url: `${SITE_URL}/`, lastModified: newest },
    { url: `${SITE_URL}/blog/`, lastModified: newest },
    ...indexedCategories(posts).map((category) => ({
      url: `${SITE_URL}/blog/category/${categorySlug(category)}/`,
      lastModified: posts.find((post) => post.category === category)?.date,
    })),
    ...getIndexablePosts().map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}/`,
      lastModified: post.date,
    })),
    { url: `${SITE_URL}/tools/`, lastModified: "2026-12-04" },
    { url: `${SITE_URL}/tools/chodeung-iphak/`, lastModified: "2026-12-04" },
    { url: `${SITE_URL}/tools/yebangjeopjong/`, lastModified: "2026-12-04" },
    ...TOOL_INTROS.map((intro) => ({ url: `${SITE_URL}${intro.path}`, lastModified: "2026-12-05" })),
    { url: `${SITE_URL}/quiz/`, lastModified: "2026-12-05" },
    { url: `${SITE_URL}${CHOSUNG_HUB_PATH}`, lastModified: "2026-12-05" },
    { url: `${SITE_URL}${CHOSUNG_GUIDE_PATH}`, lastModified: "2026-12-30" },
    ...GRADES.map((grade) => ({ url: `${SITE_URL}${gradePath(grade)}`, lastModified: "2026-12-05" })),
    ...CHOICE_QUIZZES.flatMap((quiz) => [
      { url: `${SITE_URL}${quizHubPath(quiz)}`, lastModified: "2026-12-05" },
      { url: `${SITE_URL}${quizGuidePath(quiz)}`, lastModified: "2026-12-30" },
      ...LEVEL_IDS.map((level) => ({ url: `${SITE_URL}${levelPath(quiz, level)}`, lastModified: "2026-12-05" })),
    ]),
    { url: `${SITE_URL}/about/`, lastModified: "2026-12-04" },
    { url: `${SITE_URL}/privacy/`, lastModified: "2026-12-08" },
    { url: `${SITE_URL}/terms/`, lastModified: "2026-11-12" },
    { url: `${SITE_URL}/contact/`, lastModified: "2026-11-19" },
  ];
}
