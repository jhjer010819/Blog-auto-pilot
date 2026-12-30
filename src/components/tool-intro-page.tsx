import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { pageUrl } from "@/lib/paths";
import { getTool, toolActionName, toolOgImage } from "@/lib/tools";
import { getToolIntro, type ToolIntro } from "@/lib/tool-intros";
import { pageOpenGraph, pageTwitter } from "@/lib/site";

export function toolIntroMetadata(toolId: string): Metadata {
  const intro = getToolIntro(toolId)!;
  const canonical = pageUrl(intro.path);
  return {
    title: toolId === "timetable" ? { absolute: intro.title } : intro.title,
    description: intro.description,
    alternates: { canonical },
    openGraph: pageOpenGraph({ title: intro.title, description: intro.description, url: canonical, image: toolOgImage(toolId) }),
    twitter: pageTwitter({ title: intro.title, description: intro.description, image: toolOgImage(toolId) }),
  };
}

function H3({ children }: { children: string }) {
  return <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">{children}</h3>;
}

function Bullets({ items, accent }: { items: string[]; accent: string }) {
  return (
    <ul className="mt-1.5 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: accent }} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** 하위 주소에서 열리는 도구를 본 사이트에서 소개한다. 도구 자체는 버튼으로 새 창에서 연다. */
export function ToolIntroPage({ toolId }: { toolId: string }) {
  const intro: ToolIntro = getToolIntro(toolId)!;
  const tool = getTool(toolId)!;
  const { accent, soft, border, text } = tool.theme;

  return (
    <ToolShell
      name={tool.name}
      description={intro.lede}
      path={intro.path}
      accent={accent}
      kicker="툴 안내"
      faqs={intro.faqs}
      sources={[{ title: `${toolActionName(tool)} 열기 (${new URL(tool.href!).host})`, href: tool.href!, external: true }]}
      toolId={tool.id}
      explanationTitle="이 도구가 하는 일"
      exampleTitle="이렇게 사용해요"
      explanation={
        <>
          {intro.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className="space-y-4 pt-1">
            <div>
              <H3>입력하거나 고르는 것</H3>
              <Bullets items={intro.inputs} accent={accent} />
            </div>
            <div>
              <H3>이런 분께 맞아요</H3>
              <Bullets items={intro.audience} accent={accent} />
            </div>
          </div>
        </>
      }
      example={
        <>
          <ol className="space-y-3">
            {intro.steps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-white"
                  style={{ background: accent }}
                >
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="pt-1">
            <H3>알아 두면 좋은 점</H3>
            <Bullets items={intro.notes} accent={accent} />
          </div>
          <div className="pt-1">
            <H3>업데이트 노트</H3>
            <ol className="mt-1.5 space-y-3">
              {intro.updates.map((update) => (
                <li key={update.date}>
                  <p className="text-[13px] font-bold text-[#5c6675]">
                    <time dateTime={update.date}>{update.date.replaceAll("-", ". ")}.</time>
                  </p>
                  <Bullets items={update.items} accent={accent} />
                </li>
              ))}
            </ol>
          </div>
          <div className="pt-1">
            <H3>함께 읽으면 좋은 글</H3>
            <ul className="mt-1.5 space-y-1.5">
              {intro.readMore.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="font-semibold text-[#0b8ec8] underline-offset-2 hover:underline">
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </>
      }
    >
      <section
        className="rounded-[22px] px-5 py-6 text-center sm:px-8 sm:py-8"
        style={{ background: soft, border: `1.5px solid ${border}` }}
      >
        <p className="text-[15px] font-bold leading-7" style={{ color: text }}>
          사용법을 읽었다면 바로 열어 보세요
        </p>
        <p className="mt-1 text-[13px] leading-6 text-[#5c6675]">
          도구는 별도 주소({new URL(tool.href!).host})에서 새 창으로 열립니다.
        </p>
        <a
          href={tool.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-grid h-14 min-w-[220px] place-items-center rounded-full px-8 text-[16px] font-extrabold text-white"
          style={{ background: accent }}
        >
          {toolActionName(tool)} 열기 →
        </a>
      </section>
    </ToolShell>
  );
}
