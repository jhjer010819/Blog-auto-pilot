import Link from "next/link";
import { formatPublishedDate } from "@/lib/format";
import { postPath } from "@/lib/paths";
import type { Post } from "@/lib/posts";
import { PostThumb } from "./post-thumb";

export function PostRow({ post }: { post: Post }) {
  return (
    <Link href={postPath(post.slug)} className="flex items-center gap-3 border-b border-[#e8edf3] py-3">
      <PostThumb post={post} className="h-11 w-[62px] shrink-0 rounded-md sm:h-12 sm:w-[72px]" />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block text-[14px] font-bold leading-5 tracking-[-0.03em] text-[#121417]">
          {post.title}
        </span>
        <span className="mt-0.5 block text-[11px] text-[#8b93a1]">
          {post.category}
          <span aria-hidden="true"> · </span>
          <time dateTime={post.date}>{formatPublishedDate(post.date)}</time>
        </span>
      </span>
    </Link>
  );
}
