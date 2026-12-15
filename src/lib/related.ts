import { formatPublishedDate } from "./format";
import { postPath } from "./paths";
import { getPosts, type Post } from "./posts";
import { absoluteUrl } from "./site";
import { getListedPosts, isListedPost } from "./topic";
import { getTool, isPublicTool, QUIZZES, TOOLS, type Tool } from "./tools";

export const RELATED_POST_MIN = 3;
export const RELATED_POST_MAX = 4;

export type RelatedLinkItem = {
  title: string;
  url: string;
  thumb: string | null;
  desc: string;
  /** 글 줄 아래에 작게 보여 줄 "분류 · 날짜". 툴에는 없다. */
  meta?: string;
};

export type RelatedToolEntry = {
  id: string;
  name: string;
  url: string;
  relatedTools: RelatedLinkItem[];
  relatedPosts: RelatedLinkItem[];
};

export type RelatedCatalog = {
  tools: Record<string, RelatedToolEntry>;
};

export function postMatchesTool(post: Post, tool: Tool) {
  const haystack = [post.title, post.category, post.description, ...(post.tags ?? [])].join(" ");
  return tool.topicKeywords.some((keyword) => haystack.includes(keyword));
}

/** 목록 글 중 키워드가 맞는 글을 최신순으로 고르고, 모자라면 최신 목록 글로 채워 3~4편을 맞춘다. */
export function relatedPostsFor(tool: Tool, posts: Post[] = getListedPosts()) {
  const listed = posts.filter(isListedPost).slice().sort(byRecency);
  const picked: Post[] = [];
  const seen = new Set<string>();

  for (const post of listed) {
    if (picked.length >= RELATED_POST_MAX) break;
    if (!postMatchesTool(post, tool)) continue;
    picked.push(post);
    seen.add(post.slug);
  }

  for (const post of listed) {
    if (picked.length >= RELATED_POST_MAX) break;
    if (seen.has(post.slug)) continue;
    picked.push(post);
    seen.add(post.slug);
  }

  return picked;
}

export function relatedToolsFor(tool: Tool) {
  return tool.relatedToolIds
    .map((id) => getTool(id))
    .filter((item): item is Tool => Boolean(item && item.id !== tool.id && isPublicTool(item)))
    .slice(0, 2);
}

export function relatedItemsFor(toolId: string, posts: Post[] = getListedPosts()) {
  const tool = getTool(toolId);
  if (!tool) return { tool: undefined, tools: [] as Tool[], posts: [] as Post[] };
  return { tool, tools: relatedToolsFor(tool), posts: relatedPostsFor(tool, posts) };
}

export function toolUrl(tool: Tool) {
  if (!tool.href) return absoluteUrl("/tools/");
  return tool.external ? tool.href : absoluteUrl(tool.href);
}

function asAbsolute(pathOrUrl: string | undefined) {
  if (!pathOrUrl) return null;
  return absoluteUrl(pathOrUrl);
}

export function relatedToolItem(tool: Tool): RelatedLinkItem {
  return {
    title: tool.name,
    url: toolUrl(tool),
    thumb: asAbsolute(tool.thumb ?? tool.image),
    desc: tool.description,
  };
}

export function relatedPostItem(post: Post): RelatedLinkItem {
  return {
    title: post.title,
    url: absoluteUrl(postPath(post.slug)),
    thumb: asAbsolute(post.thumbnail),
    desc: post.description,
    meta: `${post.category} · ${formatPublishedDate(post.date)}`,
  };
}

export function buildRelatedCatalog(posts: Post[] = getPosts()): RelatedCatalog {
  return {
    tools: Object.fromEntries(
      [...TOOLS, ...QUIZZES].map((tool) => {
        const listed = posts.filter(isListedPost);
        return [
          tool.id,
          {
            id: tool.id,
            name: tool.name,
            url: toolUrl(tool),
            relatedTools: relatedToolsFor(tool).map(relatedToolItem),
            relatedPosts: relatedPostsFor(tool, listed).map(relatedPostItem),
          } satisfies RelatedToolEntry,
        ];
      }),
    ),
  };
}

function byRecency(a: Post, b: Post) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug < b.slug ? -1 : 1;
}
