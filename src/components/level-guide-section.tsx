import type { LevelGuide } from "@/lib/level-guide";

/** 단계(학년) 페이지의 안내 글: 다루는 범위, 대표 낱말, 앞뒤 단계와 차이, 부모님 팁. */
export function LevelGuideSection({ guide, accent, soft, border, text }: {
  guide: LevelGuide;
  accent: string;
  soft: string;
  border: string;
  text: string;
}) {
  return (
    <div className="space-y-4 pt-1">
      <div>
        <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">이 단계에서 다루는 것</h3>
        <p className="mt-1.5">{guide.covers}</p>
      </div>
      <div>
        <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">대표 낱말과 주제</h3>
        <ul className="mt-2 flex flex-wrap gap-2">
          {guide.examples.map((example) => (
            <li
              key={example}
              className="rounded-full px-3 py-1.5 text-[13px] font-bold leading-5"
              style={{ background: soft, border: `1.5px solid ${border}`, color: text }}
            >
              {example}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">앞뒤 단계와 달라지는 점</h3>
        <p className="mt-1.5">{guide.compare}</p>
      </div>
      <div>
        <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#121417]">부모님을 위한 도움말</h3>
        <ul className="mt-1.5 space-y-2">
          {guide.tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: accent }} />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
