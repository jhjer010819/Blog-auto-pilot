"use client";

import type { ReactNode } from "react";
import { daysInMonth, seoulToday, type Ymd } from "@/lib/school-grade";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export function defaultBirth(minYear = 2005): Ymd {
  const today = seoulToday();
  const year = Math.min(today.year, Math.max(minYear, today.year - 6));
  return { year, month: 1, day: 1 };
}

export function yearOptions(minYear = 2005, now = seoulToday()) {
  const years: number[] = [];
  for (let year = now.year; year >= minYear; year -= 1) years.push(year);
  return years;
}

export function BirthDateForm({
  idPrefix,
  value,
  onChange,
  onSubmit,
  minYear = 2005,
  accent = "#0b8ec8",
  submitLabel = "계산하기",
}: {
  idPrefix: string;
  value: Ymd;
  onChange: (value: Ymd) => void;
  onSubmit: () => void;
  minYear?: number;
  accent?: string;
  submitLabel?: string;
}) {
  const years = yearOptions(minYear);
  const maxDay = daysInMonth(value.year, value.month);
  const days = Array.from({ length: maxDay }, (_, i) => i + 1);

  function update(partial: Partial<Ymd>) {
    const next = { ...value, ...partial };
    const last = daysInMonth(next.year, next.month);
    if (next.day > last) next.day = last;
    onChange(next);
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <SelectField
          id={`${idPrefix}-year`}
          label="출생 연도"
          value={value.year}
          onChange={(year) => update({ year })}
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}년
            </option>
          ))}
        </SelectField>
        <SelectField
          id={`${idPrefix}-month`}
          label="월"
          value={value.month}
          onChange={(month) => update({ month })}
        >
          {MONTHS.map((month) => (
            <option key={month} value={month}>
              {month}월
            </option>
          ))}
        </SelectField>
        <SelectField
          id={`${idPrefix}-day`}
          label="일"
          value={Math.min(value.day, maxDay)}
          onChange={(day) => update({ day })}
        >
          {days.map((day) => (
            <option key={day} value={day}>
              {day}일
            </option>
          ))}
        </SelectField>
      </div>
      <button
        type="submit"
        className="inline-flex h-11 items-center justify-center rounded-full px-5 text-[15px] font-bold text-white"
        style={{ background: accent }}
      >
        {submitLabel}
      </button>
    </form>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[13px] font-bold text-[#3f4754]">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-11 w-full rounded-2xl border border-[#e8edf3] bg-white px-3 text-[15px] font-semibold text-[#121417]"
      >
        {children}
      </select>
    </label>
  );
}
