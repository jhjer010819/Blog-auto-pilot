"use client";

import { useMemo, useState } from "react";
import { BirthDateForm, defaultBirth } from "./birth-date-form";
import { formatKoreanYmd, formatYmd, isValidYmd, type Ymd } from "@/lib/school-grade";
import { formatWindow, vaccinationDoses, type VaccineDose } from "@/lib/vaccination-schedule";

const ACCENT = "#0f766e";

export function VaccinationCalculator() {
  const [birth, setBirth] = useState<Ymd>(() => defaultBirth(2014));
  const [submitted, setSubmitted] = useState<Ymd | null>(null);

  const doses = useMemo(() => {
    if (!submitted || !isValidYmd(submitted)) return null;
    return vaccinationDoses(submitted);
  }, [submitted]);

  const groups = useMemo(() => (doses ? groupDoses(doses) : []), [doses]);

  return (
    <section className="rounded-[22px] border border-[#99f6e4] bg-white px-5 py-6 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8 sm:py-8">
      <h2 className="text-[18px] font-extrabold tracking-[-0.03em] text-[#121417] sm:text-[20px]">
        생년월일 입력
      </h2>
      <p className="mt-1 text-[14px] leading-6 text-[#6b7280]">
        아이의 출생 연도, 월, 일을 넣으면 국가예방접종 표준 시기를 날짜로 보여 줍니다. 개인 접종 기록이
        아니므로, 결과는 반드시{" "}
        <a href="https://nip.kdca.go.kr/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0f766e] underline-offset-2 hover:underline">
          예방접종도우미
        </a>
        와 담당 의사에게 확인하세요.
      </p>
      <div className="mt-4">
        <BirthDateForm
          idPrefix="vax-birth"
          value={birth}
          minYear={2014}
          accent={ACCENT}
          onChange={setBirth}
          onSubmit={() => setSubmitted(birth)}
        />
      </div>
      <noscript>
        <p className="mt-3 text-[14px] text-[#6b7280]">이 계산기는 브라우저의 자바스크립트가 켜져 있어야 합니다.</p>
      </noscript>
      {submitted && groups.length > 0 ? (
        <div className="mt-5">
          <p className="text-[13px] font-bold text-[#0f766e]">{formatKoreanYmd(submitted)}생 기준 표준 시기</p>
          <div className="mt-3 flex flex-col gap-4">
            {groups.map((group) => (
              <div key={group.key}>
                <h3 className="text-[15px] font-extrabold tracking-[-0.03em] text-[#121417]">
                  {group.title}
                  {group.track ? <span className="ml-2 text-[12px] font-bold text-[#0f766e]">{group.track}</span> : null}
                </h3>
                <ul className="mt-2 divide-y divide-[#e8edf3] overflow-hidden rounded-2xl border border-[#e8edf3]">
                  {group.doses.map((dose) => (
                    <li key={dose.id} className="bg-white px-3 py-3 sm:px-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[14px] font-bold text-[#121417]">
                          {dose.dose}
                          <span className="mt-0.5 block text-[12px] font-semibold text-[#6b7280]">{dose.timingLabel}</span>
                        </p>
                        <p className="shrink-0 text-right text-[13px] font-bold tabular-nums text-[#0f766e] sm:text-[14px]">
                          {dose.id === "flu" ? `${formatYmd(dose.window.start)} 이후` : formatWindow(dose.window)}
                        </p>
                      </div>
                      {dose.note ? <p className="mt-1.5 text-[12px] leading-5 text-[#6b7280]">{dose.note}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

type DoseGroup = { key: string; title: string; track?: string; doses: VaccineDose[] };

function groupDoses(doses: VaccineDose[]): DoseGroup[] {
  const groups: DoseGroup[] = [];
  for (const dose of doses) {
    const key = `${dose.vaccine}::${dose.track ?? ""}`;
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.doses.push(dose);
      continue;
    }
    groups.push({
      key,
      title: dose.vaccine,
      track: dose.track,
      doses: [dose],
    });
  }
  return groups;
}
