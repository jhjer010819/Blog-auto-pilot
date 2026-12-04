export type Ymd = { year: number; month: number; day: number };

export function isValidYmd(date: Ymd) {
  const { year, month, day } = date;
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const last = daysInMonth(year, month);
  return day <= last;
}

export function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function compareYmd(a: Ymd, b: Ymd) {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

/** 초·중등교육법 제13조: 6세가 된 날이 속하는 해의 다음 해 3월 1일 입학 = 출생 연도 + 7. */
export function standardEnrollmentYear(birthYear: number) {
  return birthYear + 7;
}

/** 학년도는 3월 1일에 바뀐다. */
export function schoolYearOn(date: Ymd) {
  return date.month >= 3 ? date.year : date.year - 1;
}

export function seoulToday(now = new Date()): Ymd {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: pick("year"), month: pick("month"), day: pick("day") };
}

export function formatYmd(date: Ymd) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.year}.${pad(date.month)}.${pad(date.day)}`;
}

export function formatKoreanYmd(date: Ymd) {
  return `${date.year}년 ${date.month}월 ${date.day}일`;
}

export type SchoolStage = "before" | "elementary" | "middle" | "high" | "after";

export type SchoolResult = {
  birth: Ymd;
  asOf: Ymd;
  schoolYear: number;
  enrollmentYear: number;
  earlyYear: number;
  lateYear: number;
  noticeDeadline: Ymd;
  earlyApply: { start: Ymd; end: Ymd };
  lateApply: { start: Ymd; end: Ymd };
  stage: SchoolStage;
  gradeLabel: string;
  gradeNumber: number | null;
  yearsUntil: number | null;
  janFebBirth: boolean;
};

export function calculateSchool(birth: Ymd, asOf: Ymd): SchoolResult {
  if (!isValidYmd(birth)) throw new Error("잘못된 생년월일입니다.");
  if (!isValidYmd(asOf)) throw new Error("잘못된 기준일입니다.");
  if (compareYmd(asOf, birth) < 0) throw new Error("기준일이 생일보다 앞설 수 없습니다.");

  const enrollmentYear = standardEnrollmentYear(birth.year);
  const earlyYear = enrollmentYear - 1;
  const lateYear = enrollmentYear + 1;
  const schoolYear = schoolYearOn(asOf);
  const rawGrade = schoolYear - enrollmentYear + 1;
  const janFebBirth = birth.month <= 2;

  const noticeDeadline: Ymd = { year: enrollmentYear - 1, month: 12, day: 20 };
  const earlyApply = {
    start: { year: birth.year + 5, month: 10, day: 1 },
    end: { year: birth.year + 5, month: 12, day: 31 },
  };
  const lateApply = {
    start: { year: birth.year + 6, month: 10, day: 1 },
    end: { year: birth.year + 6, month: 12, day: 31 },
  };

  let stage: SchoolStage;
  let gradeLabel: string;
  let gradeNumber: number | null = null;
  let yearsUntil: number | null = null;

  if (rawGrade < 1) {
    stage = "before";
    yearsUntil = enrollmentYear - schoolYear;
    gradeLabel =
      yearsUntil === 1
        ? `${enrollmentYear}년 3월 입학 예정 (아직 입학 전)`
        : `${enrollmentYear}년 3월 입학 예정 (입학까지 ${yearsUntil}학년도)`;
  } else if (rawGrade <= 6) {
    stage = "elementary";
    gradeNumber = rawGrade;
    gradeLabel = `초등학교 ${rawGrade}학년`;
  } else if (rawGrade <= 9) {
    stage = "middle";
    gradeNumber = rawGrade - 6;
    gradeLabel = `중학교 ${rawGrade - 6}학년 (초등 과정 졸업)`;
  } else if (rawGrade <= 12) {
    stage = "high";
    gradeNumber = rawGrade - 9;
    gradeLabel = `고등학교 ${rawGrade - 9}학년 (초등 과정 졸업)`;
  } else {
    stage = "after";
    gradeLabel = "고등학교 과정까지 지난 나이입니다.";
  }

  return {
    birth,
    asOf,
    schoolYear,
    enrollmentYear,
    earlyYear,
    lateYear,
    noticeDeadline,
    earlyApply,
    lateApply,
    stage,
    gradeLabel,
    gradeNumber,
    yearsUntil,
    janFebBirth,
  };
}
