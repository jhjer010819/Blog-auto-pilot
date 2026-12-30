import Link from "next/link";
import { isExternalTool, isQuiz, type Tool } from "@/lib/tools";
import { MediaImage } from "./media-image";

export function ToolRow({ tool }: { tool: Tool }) {
  const thumb = tool.thumb ?? tool.image;
  const body = (
    <>
      {thumb ? (
        <MediaImage
          src={thumb}
          alt=""
          className="h-11 w-11 shrink-0 rounded-md object-cover sm:h-12 sm:w-12"
        />
      ) : (
        <span
          aria-hidden="true"
          className="h-11 w-11 shrink-0 rounded-md sm:h-12 sm:w-12"
          style={{ background: tool.theme.soft, border: `1px solid ${tool.theme.border}` }}
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-bold leading-5 tracking-[-0.03em] text-[#121417]">
          {tool.name}
        </span>
        {isQuiz(tool) ? null : (
          <span className="mt-0.5 block truncate text-[12px] leading-4 text-[#8b93a1] sm:text-[13px] sm:leading-5">
            {tool.description}
          </span>
        )}
      </span>
      <span aria-hidden="true" className="shrink-0 text-[16px] font-semibold text-[#c5cdd6]">
        ›
      </span>
    </>
  );

  const className = "flex items-center gap-3 border-b border-[#e8edf3] py-3";

  if (tool.live && tool.href) {
    if (isExternalTool(tool)) {
      return (
        <a href={tool.href} target="_blank" rel="noopener noreferrer" className={className}>
          {body}
        </a>
      );
    }
    return (
      <Link href={tool.href} className={className}>
        {body}
      </Link>
    );
  }

  return <div className={className}>{body}</div>;
}
