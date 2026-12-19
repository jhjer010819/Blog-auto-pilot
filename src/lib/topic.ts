import { postPath } from "./paths";
import { getPosts, type Post, type PostLink } from "./posts";

/**
 * 홈 최신 글과 관련 글에 올릴지 정하는 규칙.
 * /blog/ 목록과 분류 페이지는 이 필터를 쓰지 않고 모든 글을 보여 준다.
 * 글 URL과 사이트맵에서는 빼지 않는다. listed로 개별 글을 예외 처리할 수 있다.
 *
 * 분류만으로는 구분할 수 없다. 교육·건강·IT·정부혜택에 주제 밖 글이 함께 있다.
 * 자동화 파이프라인이 제목·설명에 아래 키워드를 넣으면 새 글은 홈 목록에 자동으로 오른다.
 * 키워드가 부족하면 원고 front matter에 listed: true, 홈에서 빼려면 listed: false.
 */
export const ON_TOPIC_KEYWORDS = [
  "초등",
  "초1",
  "초2",
  "초3",
  "초4",
  "초5",
  "초6",
  "유치원",
  "어린이집",
  "어린이",
  "영유아",
  "유아",
  "육아",
  "돌봄",
  "늘봄",
  "취학",
  "입학",
  "예비소집",
  "닌텐도",
  "스위치",
  "게임",
  "체험학습",
  "현장학습",
  "교외체험",
  "나들이",
  "아이",
  "자녀",
  "부모",
] as const;

/** 나중에 육아 전용 분류가 생기면 그 이름만 추가하면 된다. 지금 아홉 개 분류는 전부 주제 밖 글과 섞여 있어 넣지 않는다. */
export const ON_TOPIC_CATEGORIES = [] as const;

export function isListedPost(post: Pick<Post, "title" | "category" | "description" | "listed" | "tags">) {
  if (post.listed === false) return false;
  if (post.listed === true) return true;
  if ((ON_TOPIC_CATEGORIES as readonly string[]).includes(post.category)) return true;
  const haystack = [post.title, post.category, post.description, ...(post.tags ?? [])].join(" ");
  return ON_TOPIC_KEYWORDS.some((keyword) => haystack.includes(keyword));
}

/**
 * 검색엔진 색인에 올릴 글인지 정한다. 글 front matter의 noindex: true 하나로 끄고 켠다.
 * noindex 글은 robots noindex 메타가 붙고 sitemap.xml에서 빠진다. 글 주소와 본문은 지우지 않는다.
 * 목록 노출(listed)과는 따로 움직인다: 목록에 올라도 noindex일 수 있고, 목록에서 빠져도 색인될 수 있다.
 */
export function isIndexablePost(post: Pick<Post, "noindex">) {
  return post.noindex !== true;
}

export function getIndexablePosts() {
  return getPosts().filter(isIndexablePost);
}

export function getListedPosts() {
  return getPosts().filter(isListedPost);
}

export function slugFromHref(href: string) {
  try {
    const path = href.startsWith("http://") || href.startsWith("https://")
      ? new URL(href).pathname
      : href.split(/[?#]/)[0];
    const match = path.match(/\/(?:blog|posts)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/);
    return match?.[1];
  } catch {
    return undefined;
  }
}

export function listedRelatedLinks(links: PostLink[], posts = getPosts()) {
  return links.filter((link) => {
    if (link.external || link.tone === "tool") return true;
    const slug = slugFromHref(link.href);
    if (!slug) return true;
    const target = posts.find((post) => post.slug === slug);
    if (!target) return true;
    return isListedPost(target);
  });
}

const RELATED_LIMIT = 3;

/**
 * 글 하단 관련 글. 같은 분류(2점)나 겹치는 태그(태그당 1점)가 있는 목록 글만 고른다.
 * 원고 related에 적힌 글도 이 기준을 통과해야 나온다. 맞는 글이 없으면 억지로 채우지 않는다.
 * 도구 링크와 외부 링크는 그대로 둔다.
 */
export function relatedLinksFor(post: Post, posts = getPosts()): PostLink[] {
  const listed = posts.filter((other) => other.slug !== post.slug && isListedPost(other));
  const result: PostLink[] = [];
  const seen = new Set<string>([post.slug]);

  for (const link of post.links) {
    if (link.external || link.tone === "tool") {
      result.push(link);
      continue;
    }
    const target = listed.find((other) => other.slug === slugFromHref(link.href));
    if (target && relatedScore(post, target) > 0 && !seen.has(target.slug)) {
      result.push(link);
      seen.add(target.slug);
    }
  }

  const ranked = listed
    .filter((other) => !seen.has(other.slug))
    .map((other) => ({ other, score: relatedScore(post, other) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || (a.other.date < b.other.date ? 1 : -1));

  for (const { other } of ranked) {
    if (result.length >= RELATED_LIMIT) break;
    result.push({ title: other.title, href: postPath(other.slug), tone: "default", external: false });
  }

  return result;
}

export function relatedScore(post: Pick<Post, "category" | "tags">, other: Pick<Post, "category" | "tags">) {
  const tags = new Set(post.tags ?? []);
  const shared = (other.tags ?? []).filter((tag) => tags.has(tag)).length;
  return (post.category === other.category ? 2 : 0) + shared;
}
