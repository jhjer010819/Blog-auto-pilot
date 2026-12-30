import { relatedItemsFor } from "@/lib/related";
import { PostRow } from "./post-row";
import { ToolRow } from "./tool-row";

export function ToolRelatedFooter({ toolId, hidePosts = false }: { toolId: string; hidePosts?: boolean }) {
  const related = relatedItemsFor(toolId);
  const tools = related.tools;
  const posts = hidePosts ? [] : related.posts;
  if (tools.length === 0 && posts.length === 0) return null;

  return (
    <section aria-labelledby="related-tools-heading" data-related-footer>
      <h2
        id="related-tools-heading"
        className="text-[17px] font-extrabold tracking-[-0.04em] text-[#121417] sm:text-[18px]"
      >
        같이 보면 좋은
      </h2>
      <div className="mt-1 border-t border-[#e8edf3]">
        {tools.map((tool) => (
          <ToolRow key={tool.id} tool={tool} />
        ))}
        {posts.map((post) => (
          <PostRow key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
