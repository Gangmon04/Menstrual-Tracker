// All dates are plain 'YYYY-MM-DD' strings in the user's local calendar.
// Day maths goes through UTC so daylight-saving changes never shift a result.
const DAY = 86400000;
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const MONS = MONTHS.map((n) => n.slice(0, 3));
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const pad = (n) => (n < 10 ? '0' + n : '' + n);
export const mk = (y, m, d) => y + '-' + pad(m) + '-' + pad(d);

export function isValidISO(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
};
const utc = (iso) => {
  const { y, m, d } = parse(iso);
  return Date.UTC(y, m - 1, d);
};

export function todayISO() {
  const n = new Date();
  return mk(n.getFullYear(), n.getMonth() + 1, n.getDate());
}

export const diffDays = (a, b) => Math.round((utc(a) - utc(b)) / DAY);

export function addDays(iso, n) {
  const t = new Date(utc(iso) + n * DAY);
  return mk(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

export const ymOf = (iso) => {
  const { y, m } = parse(iso);
  return { y, m };
};

export const fmtShort = (iso, monthsShort = MONS) => {
  if (!isValidISO(iso)) return '';
  const { m, d } = parse(iso);
  return d + ' ' + (monthsShort[m - 1] || MONS[m - 1]);
};

export const fmtLong = (iso, monthsShort = MONS) => {
  if (!isValidISO(iso)) return '';
  const { y, m, d } = parse(iso);
  return d + ' ' + (monthsShort[m - 1] || MONS[m - 1]) + ' ' + y;
};

export const fmtWeekday = (iso, weekdaysShort = WEEKDAYS, monthsShort = MONS) => {
  if (!isValidISO(iso)) return '';
  const { m, d } = parse(iso);
  const wd = weekdaysShort[new Date(utc(iso)).getUTCDay()] || WEEKDAYS[new Date(utc(iso)).getUTCDay()];
  return wd + ', ' + d + ' ' + (monthsShort[m - 1] || MONS[m - 1]);
};

export const countLabel = (a, b, dayWord = 'day', daysWord = 'days') => {
  if (!isValidISO(a) || !isValidISO(b)) return '';
  const n = diffDays(b, a) + 1;
  return n > 0 ? n + ' ' + (n === 1 ? dayWord : daysWord) : '';
};

export const inRange = (iso, a, b) => Boolean(iso && a && b && iso >= a && iso <= b);

// Monday-first month grid: array of rows of 7, each cell an ISO string or null.
export function monthGrid(y, m) {
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const dim = new Date(y, m, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(mk(y, m, d));
  while (cells.length % 7) cells.push(null);
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

export function stepMonth({ y, m }, dir) {
  let nm = m + dir;
  let ny = y;
  if (nm < 1) {
    nm = 12;
    ny--;
  }
  if (nm > 12) {
    nm = 1;
    ny++;
  }
  return { y: ny, m: nm };
}

export function allCyclePairs(periods, monthsShort = MONS) {
  const list = [];
  for (let i = 0; i < periods.length - 1; i++) {
    const days = diffDays(periods[i].start, periods[i + 1].start);
    if (days >= 10 && days <= 90) {
      list.push({
        days,
        start: periods[i + 1].start,
        end: periods[i + 1].end,
        month: monthsShort[parse(periods[i + 1].start).m - 1] || MONS[parse(periods[i + 1].start).m - 1],
      });
    }
  }
  return list;
}

// periods: [{start, end}] newest first.
export function cycleBars(periods, monthsShort = MONS, maxBars = 6) {
  const pairs = allCyclePairs(periods, monthsShort);
  return pairs.slice(0, maxBars).reverse().map((p) => ({ days: p.days, month: p.month }));
}

export function periodHistory(periods) {
  return periods.map((p, idx) => {
    const periodDays = Math.max(1, diffDays(p.end, p.start) + 1);
    let cycleDays = null;
    if (idx > 0) {
      const gap = diffDays(periods[idx - 1].start, p.start);
      if (gap >= 10 && gap <= 90) cycleDays = gap;
    }
    return {
      start: p.start,
      end: p.end,
      periodDays,
      cycleDays,
    };
  });
}

export function computePhaseRanges(periodLen, cycleLen) {
  const pLen = Math.max(1, Math.min(periodLen, cycleLen - 3));
  const ovDay = Math.max(pLen + 1, cycleLen - 14);
  const ovStart = Math.max(pLen + 1, ovDay - 1);
  const ovEnd = Math.min(cycleLen, ovDay + 1);
  const folStart = pLen + 1;
  const folEnd = Math.max(folStart, ovStart - 1);
  const lutStart = Math.min(cycleLen, ovEnd + 1);

  return {
    ovDay,
    menstrual: { start: 1, end: pLen },
    follicular: { start: folStart, end: folEnd },
    ovulation: { start: ovStart, end: ovEnd },
    luteal: { start: lutStart, end: cycleLen },
  };
}

export function phaseForCycleDay(cycleDay, periodLen, cycleLen) {
  const ranges = computePhaseRanges(periodLen, cycleLen);
  if (cycleDay <= ranges.menstrual.end) return 'menstrual';
  if (cycleDay < ranges.ovulation.start) return 'follicular';
  if (cycleDay <= ranges.ovulation.end) return 'ovulation';
  return 'luteal';
}

export function analyze(periods, customLen, today, customPeriodLen = 5) {
  const validPeriods = Array.isArray(periods)
    ? periods.filter((p) => p && isValidISO(p.start) && isValidISO(p.end) && p.end >= p.start)
    : [];

  const allPairs = allCyclePairs(validPeriods);
  const bars = allPairs.slice(0, 6).reverse().map((p) => ({ days: p.days, month: p.month }));
  const histAvg = allPairs.length
    ? Math.round(allPairs.reduce((a, b) => a + b.days, 0) / allPairs.length)
    : 28;
  const avg = customLen || histAvg;

  const periodDurations = validPeriods.map((p) => Math.max(1, diffDays(p.end, p.start) + 1));
  const avgPeriodLen = periodDurations.length
    ? Math.round(periodDurations.reduce((a, b) => a + b, 0) / periodDurations.length)
    : (customPeriodLen || 5);

  const lens = allPairs.map((b) => b.days);
  const shortestCycle = lens.length ? Math.min(...lens) : null;
  const longestCycle = lens.length ? Math.max(...lens) : null;
  const history = periodHistory(validPeriods);

  const cur = validPeriods[0];
  if (!cur) {
    return {
      empty: true,
      bars,
      histAvg,
      avg,
      avgPeriodLen,
      shortestCycle,
      longestCycle,
      history,
      nextISO: null,
      predictedEndISO: null,
      ovISO: null,
      fertileStartISO: null,
      fertileEndISO: null,
    };
  }

  const periodLen = Math.max(1, diffDays(cur.end, cur.start) + 1);
  const nextISO = addDays(cur.start, avg);
  const predLen = Math.max(1, customPeriodLen || avgPeriodLen || periodLen);
  const predictedEndISO = addDays(nextISO, predLen - 1);
  const toNext = diffDays(nextISO, today);
  const cycleDay = Math.max(1, diffDays(today, cur.start) + 1);

  const ranges = computePhaseRanges(periodLen, avg);
  const phaseKey = phaseForCycleDay(cycleDay, periodLen, avg);

  // Legacy label compatibility + clean key
  const legacyPhaseMap = {
    menstrual: 'Period',
    follicular: 'Follicular',
    ovulation: 'Fertile',
    luteal: 'Luteal',
  };

  const ovISO = addDays(cur.start, ranges.ovDay - 1);
  const fertileStartISO = addDays(ovISO, -5);
  const fertileEndISO = addDays(ovISO, 1);

  const lo = shortestCycle ?? avg;
  const hi = longestCycle ?? avg;
  const isRegular = hi - lo <= 3;

  return {
    empty: false,
    bars,
    histAvg,
    avg,
    avgPeriodLen,
    shortestCycle,
    longestCycle,
    history,
    nextISO,
    predictedEndISO,
    periodLen,
    cycleDay,
    phaseKey,
    phase: legacyPhaseMap[phaseKey],
    phaseRanges: ranges,
    daysLeft: Math.max(0, toNext),
    daysLate: Math.max(0, -toNext),
    ovISO,
    fertileStartISO,
    fertileEndISO,
    isRegular,
    regRange: lo === hi ? lo + ' days' : lo + '–' + hi + ' days',
    regRangeNumbers: { lo, hi },
    regLabel: isRegular ? 'Regular cycle' : 'Varies',
  };
}

// Associates any calendar date with the corresponding cycle day and phase.
export function cycleDayForDate(iso, periods, avgCycleLen = 28) {
  if (!isValidISO(iso) || !Array.isArray(periods) || !periods.length) return null;
  // periods are sorted newest first. Find the latest period with start <= iso.
  let targetIdx = -1;
  for (let i = 0; i < periods.length; i++) {
    if (periods[i].start <= iso) {
      targetIdx = i;
      break;
    }
  }
  if (targetIdx === -1) return null;
  const p = periods[targetIdx];
  const day = diffDays(iso, p.start) + 1;
  // Avoid projecting a very old historical cycle hundreds of days into the future if there are newer periods
  if (targetIdx === 0 && day > Math.max(avgCycleLen + 30, 60)) {
    return null;
  }
  const pLen = Math.max(1, diffDays(p.end, p.start) + 1);
  const cycleSpan =
    targetIdx > 0
      ? Math.max(21, diffDays(periods[targetIdx - 1].start, p.start))
      : avgCycleLen;
  const phaseKey = phaseForCycleDay(day, pLen, cycleSpan);
  return { cycleDay: day, phaseKey, period: p };
}

export function getCalendarDayMeta(iso, periods, info) {
  const cur = periods[0];
  const earlier = periods.slice(1);
  const isCurrentPeriod = Boolean(cur && inRange(iso, cur.start, cur.end));
  const isEarlierPeriod = !isCurrentPeriod && earlier.some((p) => inRange(iso, p.start, p.end));
  const isLoggedPeriod = isCurrentPeriod || isEarlierPeriod;

  const isPredictedPeriod = Boolean(
    !isLoggedPeriod &&
      info &&
      !info.empty &&
      info.nextISO &&
      info.predictedEndISO &&
      inRange(iso, info.nextISO, info.predictedEndISO)
  );

  const isOvulation = Boolean(
    !isLoggedPeriod && info && !info.empty && info.ovISO && iso === info.ovISO
  );

  const isFertile = Boolean(
    !isLoggedPeriod &&
      info &&
      !info.empty &&
      info.fertileStartISO &&
      info.fertileEndISO &&
      inRange(iso, info.fertileStartISO, info.fertileEndISO)
  );

  return {
    isCurrentPeriod,
    isEarlierPeriod,
    isLoggedPeriod,
    isPredictedPeriod,
    isOvulation,
    isFertile,
  };
}
