// Holiday calendars computed from the official rules, so they stay
// correct for any year without a data file to maintain.
// Sources: US federal holidays (OPM schedule rules) and England and
// Wales bank holidays (gov.uk rules, including substitute days).

function iso(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function toIso(date) {
  return iso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

function addDays(date, days) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

// nth weekday of a month. weekday: 0 Sunday to 6 Saturday. n: 1 to 4, or -1 for last.
function nthWeekday(year, month, weekday, n) {
  if (n === -1) {
    const last = new Date(Date.UTC(year, month, 0));
    const diff = (last.getUTCDay() - weekday + 7) % 7;
    return addDays(last, -diff);
  }
  const first = new Date(Date.UTC(year, month - 1, 1));
  const diff = (weekday - first.getUTCDay() + 7) % 7;
  return addDays(first, diff + (n - 1) * 7);
}

// US federal observed date: Saturday holidays move to Friday,
// Sunday holidays move to Monday.
function usObserved(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCDay() === 6) return addDays(date, -1);
  if (date.getUTCDay() === 0) return addDays(date, 1);
  return date;
}

export function usFederalHolidays(year) {
  const dates = [
    usObserved(year, 1, 1), // New Year's Day
    nthWeekday(year, 1, 1, 3), // Martin Luther King Jr. Day
    nthWeekday(year, 2, 1, 3), // Washington's Birthday
    nthWeekday(year, 5, 1, -1), // Memorial Day
    usObserved(year, 6, 19), // Juneteenth
    usObserved(year, 7, 4), // Independence Day
    nthWeekday(year, 9, 1, 1), // Labor Day
    nthWeekday(year, 10, 1, 2), // Columbus Day
    usObserved(year, 11, 11), // Veterans Day
    nthWeekday(year, 11, 4, 4), // Thanksgiving
    usObserved(year, 12, 25), // Christmas Day
  ];
  return dates.map(toIso).sort();
}

// Anonymous Gregorian computus for Easter Sunday.
export function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

// England and Wales substitute day: weekend bank holidays move to
// the next weekday that is not already a bank holiday.
function ukSubstitute(year, month, day, taken) {
  let date = new Date(Date.UTC(year, month - 1, day));
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6 || taken.has(toIso(date))) {
    date = addDays(date, 1);
  }
  taken.add(toIso(date));
  return date;
}

export function englandWalesBankHolidays(year) {
  const taken = new Set();
  const easter = easterSunday(year);
  const dates = [
    ukSubstitute(year, 1, 1, taken), // New Year's Day
    addDays(easter, -2), // Good Friday
    addDays(easter, 1), // Easter Monday
    nthWeekday(year, 5, 1, 1), // Early May bank holiday
    nthWeekday(year, 5, 1, -1), // Spring bank holiday
    nthWeekday(year, 8, 1, -1), // Summer bank holiday
    ukSubstitute(year, 12, 25, taken), // Christmas Day
    ukSubstitute(year, 12, 26, taken), // Boxing Day
  ];
  return dates.map(toIso).sort();
}

const PACKS = {
  "US": usFederalHolidays,
  "GB-ENG": englandWalesBankHolidays,
  "GB-WLS": englandWalesBankHolidays,
};

export function holidayPack(country, year = new Date().getFullYear()) {
  const pack = PACKS[String(country).toUpperCase()];
  if (!pack) {
    throw new Error(`unknown holiday pack: ${country}. Available: ${Object.keys(PACKS).join(", ")}`);
  }
  return pack(year);
}

export function holidayPacksForYears(country, years) {
  return years.flatMap((year) => holidayPack(country, year)).sort();
}
