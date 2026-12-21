import fs from "fs";
import path from "path";
import { ALLOWED_CATEGORIES } from "./posts";

/**
 * 다른 블로그(네이버)에 올린 글을 목록에만 보여 주는 카드.
 * 본문은 옮기지 않고 링크만 둔다. 사이트맵·관련 글·구조화 데이터에는 넣지 않는다.
 */
export type ExternalPost = {
  id: string;
  source: "naver";
  title: string;
  url: string;
  date: string;
  category: string;
  description: string;
  thumbnail?: string;
  thumbnailAlt: string;
};

export const EXTERNAL_SOURCE_LABEL: Record<ExternalPost["source"], string> = {
  naver: "네이버 블로그",
};

const FILE = path.join(process.cwd(), "content", "external-posts.json");
const CATEGORY_SET = new Set<string>(ALLOWED_CATEGORIES);

let cached: ExternalPost[] | null = null;

export function getExternalPosts(): ExternalPost[] {
  if (cached) return cached;
  const list = JSON.parse(fs.readFileSync(FILE, "utf8")) as ExternalPost[];
  for (const item of list) {
    if (!/^https:\/\/blog\.naver\.com\//.test(item.url)) throw new Error(`${item.id}: 네이버 블로그 주소가 아닙니다.`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date)) throw new Error(`${item.id}: 날짜는 YYYY-MM-DD 입니다.`);
    if (!CATEGORY_SET.has(item.category)) throw new Error(`${item.id}: 없는 분류 ${item.category}`);
  }
  cached = [...list].sort((a, b) => b.date.localeCompare(a.date));
  return cached;
}
