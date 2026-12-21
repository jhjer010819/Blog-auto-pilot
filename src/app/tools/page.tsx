import type { Metadata } from "next";
import { ToolCard } from "@/components/tool-card";
import { pageUrl } from "@/lib/paths";
import { TOOLS } from "@/lib/tools";
import { pageOpenGraph } from "@/lib/site";

const title = "툴";
const description = "마이멜로가 만든 도구입니다. 같은 사이트에서 바로 쓰는 계산기와, 각 도구 주소에서 열리는 도구가 있습니다. 하위 주소의 도구는 카드를 누르면 사용법 안내가 먼저 열립니다.";
const canonical = pageUrl("/tools/");

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: pageOpenGraph({ title, description, url: canonical }),
};

export default function ToolsPage() {
  return (
    <main className="flex-1 bg-[#f4f7fb]">
      <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="text-[1.7rem] font-extrabold tracking-[-0.04em] text-[#121417] sm:text-[2rem]">툴</h1>
        <p className="mt-2 max-w-[520px] text-[14px] leading-6 text-[#6b7280]">{description}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool, index) => (
            <li key={tool.id}>
              <ToolCard tool={tool} eager={index < 2} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
