import { calculateSchool, type Ymd } from "../src/lib/school-grade";
import { addMonths, formatWindow, vaccinationDoses } from "../src/lib/vaccination-schedule";

const asOf: Ymd = { year: 2026, month: 12, day: 4 };
let failed = 0;

function ymd(year: number, month: number, day: number): Ymd {
  return { year, month, day };
}

function eq(actual: unknown, expected: unknown, label: string) {
  const left = JSON.stringify(actual);
  const right = JSON.stringify(expected);
  if (left !== right) {
    failed += 1;
    console.error(`FAIL ${label}\n  expected: ${right}\n  actual:   ${left}`);
  } else {
    console.log(`ok   ${label}`);
  }
}

function schoolRow(birth: Ymd) {
  const result = calculateSchool(birth, asOf);
  return {
    birth: `${birth.year}-${pad(birth.month)}-${pad(birth.day)}`,
    enroll: result.enrollmentYear,
    schoolYear: result.schoolYear,
    stage: result.stage,
    label: result.gradeLabel,
    early: result.earlyYear,
    late: result.lateYear,
    notice: `${result.noticeDeadline.year}-12-20`,
    janFeb: result.janFebBirth,
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

console.log("=== 초등 입학·학년 ===");

eq(schoolRow(ymd(2019, 1, 1)).enroll, 2026, "2019-01-01 enroll");
eq(schoolRow(ymd(2019, 1, 1)).stage, "elementary", "2019-01-01 stage");
eq(schoolRow(ymd(2019, 1, 1)).label, "초등학교 1학년", "2019-01-01 grade");
eq(schoolRow(ymd(2019, 1, 15)).enroll, 2026, "2019-01-15 enroll");
eq(schoolRow(ymd(2019, 2, 28)).enroll, 2026, "2019-02-28 enroll");
eq(schoolRow(ymd(2019, 3, 1)).enroll, 2026, "2019-03-01 enroll");
eq(schoolRow(ymd(2019, 12, 31)).enroll, 2026, "2019-12-31 enroll");
eq(schoolRow(ymd(2019, 1, 15)).janFeb, true, "2019-01-15 is jan/feb");
eq(schoolRow(ymd(2019, 12, 31)).janFeb, false, "2019-12-31 not jan/feb");

eq(schoolRow(ymd(2020, 2, 10)).enroll, 2027, "2020-02-10 enroll");
eq(schoolRow(ymd(2020, 2, 10)).stage, "before", "2020-02-10 still before");
eq(schoolRow(ymd(2020, 2, 29)).enroll, 2027, "2020-02-29 leap enroll");
eq(schoolRow(ymd(2020, 2, 29)).stage, "before", "2020-02-29 still before");

eq(schoolRow(ymd(2018, 6, 1)).label, "초등학교 2학년", "2018-06-01 is 2nd grade in 2026");
eq(schoolRow(ymd(2013, 3, 1)).stage, "middle", "2013-03-01 middle");
eq(schoolRow(ymd(2013, 3, 1)).label, "중학교 1학년 (초등 과정 졸업)", "2013-03-01 mid 1");
eq(schoolRow(ymd(2008, 4, 1)).stage, "high", "2008-04-01 high");
eq(schoolRow(ymd(2008, 4, 1)).label, "고등학교 3학년 (초등 과정 졸업)", "2008-04-01 high 3");
eq(schoolRow(ymd(2007, 4, 1)).stage, "after", "2007-04-01 after");

const beforeMarch = calculateSchool(ymd(2019, 6, 1), ymd(2027, 2, 15));
eq(beforeMarch.schoolYear, 2026, "2027-02-15 still 2026 school year");
eq(beforeMarch.gradeLabel, "초등학교 1학년", "2027-02-15 still 1st grade");

const marchDay = calculateSchool(ymd(2019, 6, 1), ymd(2027, 3, 1));
eq(marchDay.schoolYear, 2027, "2027-03-01 new school year");
eq(marchDay.gradeLabel, "초등학교 2학년", "2027-03-01 becomes 2nd grade");

const early = calculateSchool(ymd(2019, 1, 15), asOf);
eq(early.earlyApply, { start: ymd(2024, 10, 1), end: ymd(2024, 12, 31) }, "early apply window");
eq(early.lateApply, { start: ymd(2025, 10, 1), end: ymd(2025, 12, 31) }, "late apply window");
eq(early.noticeDeadline, ymd(2025, 12, 20), "notice deadline");

console.log("\n=== addMonths edges ===");
eq(addMonths(ymd(2024, 1, 31), 1), ymd(2024, 2, 29), "2024-01-31 + 1 month leap");
eq(addMonths(ymd(2023, 1, 31), 1), ymd(2023, 2, 28), "2023-01-31 + 1 month non-leap");
eq(addMonths(ymd(2020, 2, 29), 12), ymd(2021, 2, 28), "leap birthday + 12 months");
eq(addMonths(ymd(2024, 3, 1), 6), ymd(2024, 9, 1), "2024-03-01 + 6 months");

console.log("\n=== 예방접종 2024-03-01 ===");
const vax = Object.fromEntries(
  vaccinationDoses(ymd(2024, 3, 1)).map((dose) => [dose.id, formatWindow(dose.window)]),
);
eq(vax["hepb-1"], "2024.03.01", "HepB 1");
eq(vax["hepb-2"], "2024.04.01", "HepB 2");
eq(vax["hepb-3"], "2024.09.01", "HepB 3");
eq(vax["bcg"], "2024.03.01 ~ 2024.04.01", "BCG within 1 month");
eq(vax["dtap-1"], "2024.05.01", "DTaP 1");
eq(vax["dtap-2"], "2024.07.01", "DTaP 2");
eq(vax["dtap-3"], "2024.09.01", "DTaP 3");
eq(vax["dtap-4"], "2025.06.01 ~ 2025.09.01", "DTaP 4 15-18m");
eq(vax["hib-4"], "2025.03.01 ~ 2025.06.01", "Hib 4 12-15m");
eq(vax["mmr-1"], "2025.03.01 ~ 2025.06.01", "MMR 1");
eq(vax["var"], "2025.03.01 ~ 2025.06.01", "varicella");
eq(vax["ipv-3"], "2024.09.01 ~ 2025.09.01", "IPV 3 window 6-18m");
eq(vax["flu"], "2024.09.01", "flu start at 6 months");
eq(vax["dtap-5"].startsWith("2028.03.01"), true, "DTaP 5 starts at 4th birthday");

console.log("\n=== 예방접종 2019-01-15 (1월생) 일부 ===");
const jan = Object.fromEntries(
  vaccinationDoses(ymd(2019, 1, 15)).map((dose) => [dose.id, formatWindow(dose.window)]),
);
eq(jan["hepb-1"], "2019.01.15", "Jan HepB 1");
eq(jan["hepb-2"], "2019.02.15", "Jan HepB 2");
eq(jan["hepb-3"], "2019.07.15", "Jan HepB 3");
eq(jan["dtap-1"], "2019.03.15", "Jan DTaP 1");
eq(jan["mmr-1"], "2020.01.15 ~ 2020.04.15", "Jan MMR 1");
eq(jan["tdap"].startsWith("2030.01.15"), true, "Tdap from 11th birthday");

console.log("\n=== 예방접종 2024-01-31 (월말) ===");
const endJan = Object.fromEntries(
  vaccinationDoses(ymd(2024, 1, 31)).map((dose) => [dose.id, formatWindow(dose.window)]),
);
eq(endJan["hepb-2"], "2024.02.29", "Jan 31 + 1 month leap");
eq(endJan["dtap-1"], "2024.03.31", "Jan 31 + 2 months");

console.log("\n======= 입학 시험 표 (기준일 2026-12-04) =======");
const cases: Ymd[] = [
  ymd(2019, 1, 1),
  ymd(2019, 1, 15),
  ymd(2019, 2, 28),
  ymd(2019, 6, 1),
  ymd(2019, 12, 31),
  ymd(2020, 2, 10),
  ymd(2020, 2, 29),
  ymd(2018, 6, 1),
  ymd(2013, 3, 1),
  ymd(2008, 4, 1),
];
console.log("생년월일\t입학 연도\t학년도\t상태\t조기\t연기\t취학통지 기한\t1·2월생");
for (const birth of cases) {
  const row = schoolRow(birth);
  console.log(
    `${row.birth}\t${row.enroll}\t${row.schoolYear}\t${row.label}\t${row.early}\t${row.late}\t${row.notice}\t${row.janFeb ? "예" : "아니오"}`,
  );
}

if (failed > 0) {
  console.error(`\n${failed} test(s) failed`);
  process.exit(1);
}
console.log("\nAll tests passed");
