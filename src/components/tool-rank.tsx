import { TOOLS, type Tool } from "@/lib/tools";
import { MediaImage } from "./media-image";

export function ToolBadge({ live }: { live: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
        live ? "bg-[#e7f6fd] text-[#0369a1]" : "bg-[#f3f4f6] text-[#6b7280]"
      }`}
    >
      {live ? "Live" : "준비중"}
    </span>
  );
}

export function ToolVisual({
  tool,
  className,
  alt = "",
  eager = false,
  compact = false,
}: {
  tool: Tool;
  className?: string;
  alt?: string;
  eager?: boolean;
  compact?: boolean;
}) {
  const src = compact ? tool.thumb ?? tool.image : tool.image ?? tool.thumb;
  if (src) {
    return (
      <MediaImage
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        className={`object-cover ${className ?? ""}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`grid place-items-center ${className ?? ""}`}
      style={{ background: tool.theme.soft, color: tool.theme.accent }}
    >
      <svg viewBox="0 0 48 48" className="h-16 w-auto sm:h-[72px]" fill="none">
        <rect x="8" y="10" width="32" height="28" rx="4" stroke="currentColor" strokeWidth="2.4" />
        <path d="M8 18h32M18 10v8M30 10v8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function ToolRank({ headingId = "tool-rank-heading" }: { headingId?: string }) {
  return <ToolRankList tools={TOOLS} headingId={headingId} />;
}

function ToolRankList({ tools, headingId }: { tools: Tool[]; headingId: string }) {
  return (
    <section aria-labelledby={headingId} className="rounded-[22px] border border-[#e8edf3] bg-white p-4 shadow-[0_8px_28px_rgba(18,20,23,0.04)]">
      <h2 id={headingId} className="px-1 text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">
        툴 순위
      </h2>
      <ol className="mt-3 flex flex-col gap-2">
        {tools.map((tool, index) => {
          const body = (
            <>
              <span className="w-5 shrink-0 text-[16px] font-black tabular-nums text-[#121417]">
                {index + 1}
              </span>
              <ToolVisual tool={tool} compact className="h-12 w-12 shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                  <span className="text-[14px] font-bold leading-5 tracking-[-0.02em] text-[#121417]">
                    {tool.name}
                  </span>
                  <ToolBadge live={tool.live} />
                </span>
                <span className="mt-0.5 block truncate text-[12px] leading-5 text-[#6b7280]">
                  {tool.description}
                </span>
              </span>
            </>
          );
          const className = "flex items-center gap-2.5 rounded-2xl px-1 py-1.5";
          return (
            <li key={tool.id}>
              {tool.live && tool.href ? (
                <a
                  href={tool.href}
                  target={tool.external ? "_blank" : undefined}
                  rel={tool.external ? "noopener noreferrer" : undefined}
                  className={`${className} transition-colors hover:bg-[#f5fbfe]`}
                >
                  {body}
                </a>
              ) : (
                <div className={className}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
