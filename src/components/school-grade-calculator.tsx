"use client";

import { useMemo, useState } from "react";
import { BirthDateForm, defaultBirth } from "./birth-date-form";
import {
  calculateSchool,
  formatKoreanYmd,
  seoulToday,
  type SchoolResult,
  type Ymd,
} from "@/lib/school-grade";

const ACCENT = "#2563eb";

export function SchoolGradeCalculator() {
  const [birth, setBirth] = useState<Ymd>(() => defaultBirth());
  const [submitted, setSubmitted] = useState<Ymd | null>(null);
  const [error, setError] = useState("");

  const result = useMemo(() => {
    if (!submitted) return null;
    try {
      return calculateSchool(submitted, seoulToday());
    } catch (err) {
      return err instanceof Error ? err.message : "계산할 수 없습니다.";
    }
  }, [submitted]);

  return (
    <section className="rounded-[22px] border border-[#bfdbfe] bg-white px-5 py-6 shadow-[0_8px_28px_rgba(18,20,23,0.04)] sm:px-8 sm:py-8">
      <h2 className="text-[18px] font-extrabold tracking-[-0.03em] text-[#121417] sm:text-[20px]">
        생년월일 입력
      </h2>
      <p className="mt-1 text-[14px] leading-6 text-[#6b7280]">
        아이의 출생 연도, 월, 일을 넣고 계산하세요. 학년은 오늘(한국 시간) 기준으로 보여 줍니다.
      </p>
      <div className="mt-4">
        <BirthDateForm
          idPrefix="school-birth"
          value={birth}
          onChange={setBirth}
          accent={ACCENT}
          onSubmit={() => {
            setError("");
            setSubmitted(birth);
          }}
        />
      </div>
      <noscript>
        <p className="mt-3 text-[14px] text-[#6b7280]">이 계산기는 브라우저의 자바스크립트가 켜져 있어야 합니다.</p>
      </noscript>
      {typeof result === "string" ? (
        <p className="mt-4 text-[14px] font-semibold text-[#b91c1c]">{result}</p>
      ) : result ? (
        <SchoolResultCard result={result} />
      ) : error ? (
        <p className="mt-4 text-[14px] font-semibold text-[#b91c1c]">{error}</p>
      ) : null}
    </section>
  );
}

function SchoolResultCard({ result }: { result: SchoolResult }) {
  return (
    <div className="mt-5 rounded-[18px] bg-[#eff6ff] px-4 py-4 sm:px-5">
      <p className="text-[13px] font-bold text-[#1d4ed8]">
        {formatKoreanYmd(result.asOf)} 기준
      </p>
      <p className="mt-2 text-[1.35rem] font-extrabold tracking-[-0.04em] text-[#121417]">
        {result.enrollmentYear}년 3월 1일 입학
      </p>
      <p className="mt-1 text-[16px] font-bold text-[#1e3a8a]">{result.gradeLabel}</p>
      <p className="mt-3 text-[14px] leading-6 text-[#3f4754]">
        {result.schoolYear}학년도 기준입니다. 출생 연도 {result.birth.year}년생은 원칙적으로{" "}
        {result.enrollmentYear}년 3월 1일에 초등학교에 입학합니다.
      </p>
      {result.janFebBirth ? (
        <p className="mt-2 text-[14px] leading-6 text-[#3f4754]">
          1월·2월생이어도, 현행 법령은 같은 해 1월 1일부터 12월 31일생을 같은 입학 연도로 봅니다. 이른바
          ‘빠른 년생’처럼 자동으로 한 해 일찍 들어가지는 않습니다.
        </p>
      ) : null}
      <ul className="mt-4 flex flex-col gap-2 text-[14px] leading-6 text-[#3f4754]">
        <li>
          <span className="font-bold text-[#121417]">조기입학(1년 일찍, 선택):</span> {result.earlyYear}년
          3월. 신청은 {formatKoreanYmd(result.earlyApply.start)}–{formatKoreanYmd(result.earlyApply.end)},
          거주지 읍·면·동.
        </li>
        <li>
          <span className="font-bold text-[#121417]">입학연기(1년 늦게, 선택):</span> {result.lateYear}년
          3월. 신청은 {formatKoreanYmd(result.lateApply.start)}–{formatKoreanYmd(result.lateApply.end)},
          거주지 읍·면·동.
        </li>
        <li>
          <span className="font-bold text-[#121417]">취학통지:</span> 입학 전해{" "}
          {formatKoreanYmd(result.noticeDeadline)}까지 보호자에게 통지하는 것이 법정 기한입니다.
        </li>
        <li>
          <span className="font-bold text-[#121417]">예비소집:</span> 날짜는 학교마다 다릅니다. 취학통지서와
          학교 안내를 확인하세요.
        </li>
      </ul>
    </div>
  );
}
