import { daysInMonth, formatYmd, type Ymd } from "./school-grade";

export type DoseWindow = {
  start: Ymd;
  end?: Ymd;
};

export type VaccineDose = {
  id: string;
  vaccine: string;
  dose: string;
  timingLabel: string;
  window: DoseWindow;
  note?: string;
  track?: string;
};

/** 같은 달의 날짜가 없으면 그 달의 마지막 날로 맞춘다. */
export function addMonths(date: Ymd, months: number): Ymd {
  const monthIndex = date.month - 1 + months;
  const year = date.year + Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12 + 1;
  const day = Math.min(date.day, daysInMonth(year, month));
  return { year, month, day };
}

export function addYears(date: Ymd, years: number): Ymd {
  return addMonths(date, years * 12);
}

function dayBefore(date: Ymd): Ymd {
  if (date.day > 1) return { ...date, day: date.day - 1 };
  if (date.month > 1) {
    const month = date.month - 1;
    return { year: date.year, month, day: daysInMonth(date.year, month) };
  }
  return { year: date.year - 1, month: 12, day: 31 };
}

function point(date: Ymd): DoseWindow {
  return { start: date, end: date };
}

function untilMonth(date: Ymd, months: number): DoseWindow {
  return { start: date, end: addMonths(date, months) };
}

function ageRange(date: Ymd, fromYears: number, throughYears: number): DoseWindow {
  const start = addYears(date, fromYears);
  const end = dayBefore(addYears(date, throughYears + 1));
  return { start, end };
}

/**
 * 질병관리청 「예방접종의 실시기준 및 방법」 [별표1]과
 * 2026년 국가예방접종 지침의 표준접종시기를 출생일에 대입한다.
 * 따라잡기·고위험군·계절 사업 날짜는 넣지 않는다.
 */
export function vaccinationDoses(birth: Ymd): VaccineDose[] {
  const m = (n: number) => addMonths(birth, n);
  const y = (n: number) => addYears(birth, n);

  const doses: VaccineDose[] = [
    {
      id: "hepb-1",
      vaccine: "B형간염(HepB)",
      dose: "1차",
      timingLabel: "생후 0개월(출생 시)",
      window: point(birth),
      note: "모체가 B형간염 표면항원 양성이거나 결과를 모를 때는 출생 12시간 이내 접종이 권장됩니다. 자세한 방법은 의료진과 확인하세요.",
    },
    {
      id: "hepb-2",
      vaccine: "B형간염(HepB)",
      dose: "2차",
      timingLabel: "생후 1개월",
      window: point(m(1)),
    },
    {
      id: "hepb-3",
      vaccine: "B형간염(HepB)",
      dose: "3차",
      timingLabel: "생후 6개월",
      window: point(m(6)),
    },
    {
      id: "bcg",
      vaccine: "결핵(BCG, 피내용)",
      dose: "1회",
      timingLabel: "생후 1개월 이내",
      window: untilMonth(birth, 1),
    },
    {
      id: "dtap-1",
      vaccine: "디프테리아·파상풍·백일해(DTaP)",
      dose: "1차",
      timingLabel: "생후 2개월",
      window: point(m(2)),
    },
    {
      id: "dtap-2",
      vaccine: "디프테리아·파상풍·백일해(DTaP)",
      dose: "2차",
      timingLabel: "생후 4개월",
      window: point(m(4)),
    },
    {
      id: "dtap-3",
      vaccine: "디프테리아·파상풍·백일해(DTaP)",
      dose: "3차",
      timingLabel: "생후 6개월",
      window: point(m(6)),
    },
    {
      id: "dtap-4",
      vaccine: "디프테리아·파상풍·백일해(DTaP)",
      dose: "4차",
      timingLabel: "생후 15~18개월",
      window: { start: m(15), end: m(18) },
    },
    {
      id: "dtap-5",
      vaccine: "디프테리아·파상풍·백일해(DTaP)",
      dose: "5차",
      timingLabel: "4~6세",
      window: ageRange(birth, 4, 6),
    },
    {
      id: "tdap",
      vaccine: "디프테리아·파상풍·백일해(Tdap)",
      dose: "추가",
      timingLabel: "11~12세",
      window: ageRange(birth, 11, 12),
      note: "백일해 포함 백신이 금기이면 해당 연령에 허가된 Td 백신으로 대체할 수 있습니다.",
    },
    {
      id: "ipv-1",
      vaccine: "폴리오(IPV)",
      dose: "1차",
      timingLabel: "생후 2개월",
      window: point(m(2)),
    },
    {
      id: "ipv-2",
      vaccine: "폴리오(IPV)",
      dose: "2차",
      timingLabel: "생후 4개월",
      window: point(m(4)),
    },
    {
      id: "ipv-3",
      vaccine: "폴리오(IPV)",
      dose: "3차",
      timingLabel: "생후 6개월(6~18개월까지 가능)",
      window: { start: m(6), end: m(18) },
      note: "표준 시기는 생후 6개월이며, 3차는 생후 18개월까지 접종할 수 있습니다.",
    },
    {
      id: "ipv-4",
      vaccine: "폴리오(IPV)",
      dose: "4차",
      timingLabel: "4~6세",
      window: ageRange(birth, 4, 6),
    },
    {
      id: "hib-1",
      vaccine: "b형헤모필루스인플루엔자(Hib)",
      dose: "1차",
      timingLabel: "생후 2개월",
      window: point(m(2)),
    },
    {
      id: "hib-2",
      vaccine: "b형헤모필루스인플루엔자(Hib)",
      dose: "2차",
      timingLabel: "생후 4개월",
      window: point(m(4)),
    },
    {
      id: "hib-3",
      vaccine: "b형헤모필루스인플루엔자(Hib)",
      dose: "3차",
      timingLabel: "생후 6개월",
      window: point(m(6)),
    },
    {
      id: "hib-4",
      vaccine: "b형헤모필루스인플루엔자(Hib)",
      dose: "4차",
      timingLabel: "생후 12~15개월",
      window: { start: m(12), end: m(15) },
    },
    {
      id: "pcv-1",
      vaccine: "폐렴구균 단백결합(PCV)",
      dose: "1차",
      timingLabel: "생후 2개월",
      window: point(m(2)),
    },
    {
      id: "pcv-2",
      vaccine: "폐렴구균 단백결합(PCV)",
      dose: "2차",
      timingLabel: "생후 4개월",
      window: point(m(4)),
    },
    {
      id: "pcv-3",
      vaccine: "폐렴구균 단백결합(PCV)",
      dose: "3차",
      timingLabel: "생후 6개월",
      window: point(m(6)),
    },
    {
      id: "pcv-4",
      vaccine: "폐렴구균 단백결합(PCV)",
      dose: "4차",
      timingLabel: "생후 12~15개월",
      window: { start: m(12), end: m(15) },
    },
    {
      id: "rv5-1",
      vaccine: "로타바이러스",
      dose: "1차",
      timingLabel: "생후 2개월",
      window: point(m(2)),
      track: "사람-소 재배열 백신(3회)",
      note: "대상은 생후 8개월 0일 이하입니다. 쓰는 백신 종류는 병원에서 확인하세요.",
    },
    {
      id: "rv5-2",
      vaccine: "로타바이러스",
      dose: "2차",
      timingLabel: "생후 4개월",
      window: point(m(4)),
      track: "사람-소 재배열 백신(3회)",
    },
    {
      id: "rv5-3",
      vaccine: "로타바이러스",
      dose: "3차",
      timingLabel: "생후 6개월",
      window: point(m(6)),
      track: "사람-소 재배열 백신(3회)",
      note: "3차는 생후 8개월 0일을 넘기지 않아야 합니다.",
    },
    {
      id: "rv1-1",
      vaccine: "로타바이러스",
      dose: "1차",
      timingLabel: "생후 2개월",
      window: point(m(2)),
      track: "사람 로타바이러스 백신(2회)",
      note: "대상은 생후 8개월 0일 이하입니다. 쓰는 백신 종류는 병원에서 확인하세요.",
    },
    {
      id: "rv1-2",
      vaccine: "로타바이러스",
      dose: "2차",
      timingLabel: "생후 4개월",
      window: point(m(4)),
      track: "사람 로타바이러스 백신(2회)",
    },
    {
      id: "mmr-1",
      vaccine: "홍역·유행성이하선염·풍진(MMR)",
      dose: "1차",
      timingLabel: "생후 12~15개월",
      window: { start: m(12), end: m(15) },
    },
    {
      id: "mmr-2",
      vaccine: "홍역·유행성이하선염·풍진(MMR)",
      dose: "2차",
      timingLabel: "4~6세",
      window: ageRange(birth, 4, 6),
    },
    {
      id: "var",
      vaccine: "수두",
      dose: "1회",
      timingLabel: "생후 12~15개월",
      window: { start: m(12), end: m(15) },
    },
    {
      id: "hepa-1",
      vaccine: "A형간염",
      dose: "1차",
      timingLabel: "생후 12~23개월",
      window: { start: m(12), end: m(23) },
    },
    {
      id: "hepa-2",
      vaccine: "A형간염",
      dose: "2차",
      timingLabel: "1차 후 6~12개월(또는 6~18개월)",
      window: { start: m(18), end: m(35) },
      note: "2차 시기는 1차 접종일로부터 계산합니다. 1차를 생후 12개월에 맞으면 생후 18~24개월(최대 18개월 뒤)이 기준입니다. 실제 1차 날짜는 병원 기록으로 확인하세요.",
    },
    {
      id: "ijev-1",
      vaccine: "일본뇌염 불활성화 백신",
      dose: "1차",
      timingLabel: "생후 12~23개월",
      window: { start: m(12), end: m(23) },
      track: "불활성화 백신(5회)",
      note: "불활성화 백신과 약독화 생백신 중 어느 쪽으로 맞출지는 의료진과 정합니다. 두 일정을 함께 따르지 마세요.",
    },
    {
      id: "ijev-2",
      vaccine: "일본뇌염 불활성화 백신",
      dose: "2차",
      timingLabel: "1차 후 1개월",
      window: { start: m(13), end: m(24) },
      track: "불활성화 백신(5회)",
      note: "1차와 2차는 1개월 간격입니다. 표의 날짜는 1차를 생후 12개월에 시작한 경우를 참고로 보여 줍니다.",
    },
    {
      id: "ijev-3",
      vaccine: "일본뇌염 불활성화 백신",
      dose: "3차",
      timingLabel: "생후 24~35개월(1차 1년 후)",
      window: { start: m(24), end: m(35) },
      track: "불활성화 백신(5회)",
    },
    {
      id: "ijev-4",
      vaccine: "일본뇌염 불활성화 백신",
      dose: "4차",
      timingLabel: "6세",
      window: ageRange(birth, 6, 6),
      track: "불활성화 백신(5회)",
    },
    {
      id: "ijev-5",
      vaccine: "일본뇌염 불활성화 백신",
      dose: "5차",
      timingLabel: "12세",
      window: ageRange(birth, 12, 12),
      track: "불활성화 백신(5회)",
    },
    {
      id: "ljev-1",
      vaccine: "일본뇌염 약독화 생백신",
      dose: "1차",
      timingLabel: "생후 12~23개월",
      window: { start: m(12), end: m(23) },
      track: "약독화 생백신(2회)",
      note: "불활성화 백신과 약독화 생백신 중 어느 쪽으로 맞출지는 의료진과 정합니다.",
    },
    {
      id: "ljev-2",
      vaccine: "일본뇌염 약독화 생백신",
      dose: "2차",
      timingLabel: "1차 12개월 후",
      window: { start: m(24), end: m(35) },
      track: "약독화 생백신(2회)",
      note: "2차는 1차 접종일로부터 12개월 뒤에 실시합니다. 표의 날짜는 1차를 생후 12개월에 시작한 경우를 참고로 보여 줍니다.",
    },
    {
      id: "hpv-1",
      vaccine: "사람유두종바이러스(HPV)",
      dose: "1차",
      timingLabel: "12~14세(0개월)",
      window: ageRange(birth, 12, 14),
      note: "12~14세는 0개월, 6개월 간격으로 2회 접종합니다. 15세 이후는 횟수가 달라질 수 있습니다.",
    },
    {
      id: "hpv-2",
      vaccine: "사람유두종바이러스(HPV)",
      dose: "2차",
      timingLabel: "1차 6개월 후",
      window: { start: addMonths(y(12), 6), end: addMonths(y(15), 6) },
      note: "2차는 1차 접종일로부터 6개월 뒤입니다. 시작일은 12세 생일에 1차를 맞았다고 가정한 참고 날짜입니다.",
    },
    {
      id: "flu",
      vaccine: "인플루엔자",
      dose: "매년",
      timingLabel: "생후 6개월부터, 매년 국가예방접종 사업 기간",
      window: { start: m(6) },
      note: "날짜가 해마다 공고되므로 여기서는 첫 대상 시작일만 보여 줍니다. 과거 접종력이 없거나 첫해에 1회만 맞은 만 9세 미만은 1개월 간격으로 2회, 이후 매년 1회입니다.",
    },
  ];

  return doses;
}

export function formatWindow(window: DoseWindow) {
  if (
    !window.end ||
    (window.end.year === window.start.year &&
      window.end.month === window.start.month &&
      window.end.day === window.start.day)
  ) {
    return formatYmd(window.start);
  }
  return `${formatYmd(window.start)} ~ ${formatYmd(window.end)}`;
}
