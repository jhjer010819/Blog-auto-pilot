import Link from "next/link";
import { isExternalTool, type Tool } from "@/lib/tools";
import { ToolBadge, ToolVisual } from "./tool-rank";

export function ToolCard({ tool, eager = false }: { tool: Tool; eager?: boolean }) {
  const card = (
    <>
      <span className="block h-[5px] w-full" style={{ background: tool.theme.accent }} />
      <ToolVisual
        tool={tool}
        alt={tool.image ? tool.imageAlt : ""}
        eager={eager}
        className="aspect-[16/9] w-full"
      />
      <span className="flex flex-1 flex-col px-4 pb-5 pt-4">
        <span className="flex items-start justify-between gap-2">
          <span className="text-[16px] font-extrabold leading-snug tracking-[-0.03em] text-[#121417]">
            {tool.name}
          </span>
          <ToolBadge live={tool.live} />
        </span>
        <span className="mt-2 text-[13px] leading-5 text-[#5c6675] sm:text-[14px] sm:leading-6">
          {tool.description}
        </span>
        {tool.live && tool.href ? (
          <span className="mt-auto pt-3 text-[13px] font-bold" style={{ color: tool.theme.text }}>
            {tool.introHref ? "사용법 보기 →" : isExternalTool(tool) ? "사이트로 이동 →" : "바로 가기 →"}
          </span>
        ) : (
          <span className="mt-auto pt-3 text-[13px] font-semibold text-[#8b93a1]">곧 열립니다</span>
        )}
      </span>
    </>
  );

  const className =
    "flex h-full flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_8px_28px_rgba(18,20,23,0.04)] transition duration-200 hover:-translate-y-0.5";
  const style = { border: `1px solid ${tool.theme.border}` };

  if (tool.live && tool.href) {
    if (tool.introHref) {
      return (
        <Link href={tool.introHref} className={className} style={style}>
          {card}
        </Link>
      );
    }
    if (isExternalTool(tool)) {
      return (
        <a href={tool.href} target="_blank" rel="noopener noreferrer" className={className} style={style}>
          {card}
        </a>
      );
    }
    return (
      <Link href={tool.href} className={className} style={style}>
        {card}
      </Link>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_8px_28px_rgba(18,20,23,0.04)]" style={style}>
      {card}
    </div>
  );
}
