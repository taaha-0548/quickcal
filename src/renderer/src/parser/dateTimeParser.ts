/**
 * Date/Time parser — extracts a resolved start datetime from natural language text.
 * Returns a DateTimeResult or null.
 *
 * Supports:
 *   today, tomorrow, tonight, monday–sunday, next monday
 *   June 12, 12 June, 12/06/2026
 *   5pm, 5 pm, 17:00, 9:30am, at 6
 *
 * Ambiguous hour (1–7) → PM, (8–11) → AM, 12 → PM (per plan §15.5)
 */

export type DateTimeResult = {
  date: Date;
  dateText: string;    // human label, e.g. "Tomorrow, June 7"
  timeText: string;    // human label, e.g. "5:00 PM"
  hasTime: boolean;
  isAmbiguous: boolean; // time was inferred AM/PM
  assumption?: string;  // e.g. "Assuming 6:00 PM"
  consumedPatterns: string[]; // tokens/patterns to strip from title extraction
};

const MONTHS: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const WEEKDAYS: Record<string, number> = {
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
};

function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function formatDateLabel(d: Date): string {
  const now = today();
  const tomorrow = addDays(now, 1);
  if (d.toDateString() === now.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatTimeLabel(h: number, m: number): string {
  const ampm = h < 12 ? 'AM' : 'PM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${displayH}:${String(m).padStart(2, '0')} ${ampm}`;
}

/**
 * Resolve ambiguous hour using plan rules:
 * 1–7 → PM, 8–11 → AM, 12 → PM (noon)
 */
function resolveAmbiguousHour(h: number): { hour: number; isAmbiguous: boolean } {
  if (h === 12) return { hour: 12, isAmbiguous: false };
  if (h >= 1 && h <= 7) return { hour: h + 12, isAmbiguous: true };
  if (h >= 8 && h <= 11) return { hour: h, isAmbiguous: true };
  return { hour: h, isAmbiguous: false };
}

export function parseDateTimeFromText(text: string): DateTimeResult | null {
  const lower = text.toLowerCase();
  const consumed: string[] = [];

  // ── 1. Parse DATE ─────────────────────────────────────────────────────────

  let parsedDate: Date | null = null;
  let dateLabel = '';

  // tonight → today
  if (/\btonight\b/.test(lower)) {
    parsedDate = today();
    dateLabel = 'Today';
    consumed.push('tonight');
  } else if (/\btoday\b/.test(lower)) {
    parsedDate = today();
    dateLabel = 'Today';
    consumed.push('today');
  } else if (/\btomorrow\b/.test(lower)) {
    parsedDate = addDays(today(), 1);
    dateLabel = formatDateLabel(parsedDate);
    consumed.push('tomorrow');
  } else {
    // "next <weekday>"
    const nextWeekdayMatch = lower.match(/\bnext\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)\b/);
    if (nextWeekdayMatch) {
      const targetDay = WEEKDAYS[nextWeekdayMatch[1]];
      const base = today();
      const currentDay = base.getDay();
      let daysAhead = (targetDay - currentDay + 7) % 7 || 7;
      parsedDate = addDays(base, daysAhead + 7); // "next" always means the following week
      dateLabel = formatDateLabel(parsedDate);
      consumed.push(nextWeekdayMatch[0]);
    } else {
      // "<weekday>" (e.g. "monday", "friday")
      const weekdayMatch = lower.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)\b/);
      if (weekdayMatch) {
        const targetDay = WEEKDAYS[weekdayMatch[1]];
        const base = today();
        const currentDay = base.getDay();
        let daysAhead = (targetDay - currentDay + 7) % 7 || 7;
        parsedDate = addDays(base, daysAhead);
        dateLabel = formatDateLabel(parsedDate);
        consumed.push(weekdayMatch[0]);
      } else {
        // "June 12" or "12 June"
        const monthDayMatch = lower.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\s+(\d{1,2})\b/);
        const dayMonthMatch = lower.match(/\b(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\b/);
        const numericDateMatch = lower.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);

        if (monthDayMatch) {
          const month = MONTHS[monthDayMatch[1]];
          const day = parseInt(monthDayMatch[2]);
          const year = new Date().getFullYear();
          parsedDate = new Date(year, month, day);
          if (parsedDate < today()) parsedDate.setFullYear(year + 1);
          dateLabel = formatDateLabel(parsedDate);
          consumed.push(monthDayMatch[0]);
        } else if (dayMonthMatch) {
          const day = parseInt(dayMonthMatch[1]);
          const month = MONTHS[dayMonthMatch[2]];
          const year = new Date().getFullYear();
          parsedDate = new Date(year, month, day);
          if (parsedDate < today()) parsedDate.setFullYear(year + 1);
          dateLabel = formatDateLabel(parsedDate);
          consumed.push(dayMonthMatch[0]);
        } else if (numericDateMatch) {
          const day = parseInt(numericDateMatch[1]);
          const month = parseInt(numericDateMatch[2]) - 1;
          const year = numericDateMatch[3]
            ? (numericDateMatch[3].length === 2 ? 2000 + parseInt(numericDateMatch[3]) : parseInt(numericDateMatch[3]))
            : new Date().getFullYear();
          parsedDate = new Date(year, month, day);
          dateLabel = formatDateLabel(parsedDate);
          consumed.push(numericDateMatch[0]);
        }
      }
    }
  }

  // ── 2. Parse TIME ─────────────────────────────────────────────────────────

  let hasTime = false;
  let isAmbiguous = false;
  let assumption: string | undefined;
  let timeHour = 0;
  let timeMinute = 0;
  let timeLabel = '';

  // "9:30am", "9:30 am", "17:30", "9:30"
  const fullTimeMatch = lower.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)?\b/);
  // "5pm", "5 pm", "9am"
  const shortTimeAmPmMatch = lower.match(/\b(\d{1,2})\s*(am|pm)\b/);
  // "at 6" — bare ambiguous number after "at"
  const atBareMatch = lower.match(/\bat\s+(\d{1,2})\b(?!\s*[:/])/);
  // bare number 1–12 at end of string with no am/pm (e.g. "meeting friday 6")
  const bareFinalNumber = lower.match(/\b(\d{1,2})\s*$/);

  if (fullTimeMatch) {
    timeHour = parseInt(fullTimeMatch[1]);
    timeMinute = parseInt(fullTimeMatch[2]);
    const meridiem = fullTimeMatch[3];
    if (meridiem === 'pm' && timeHour !== 12) timeHour += 12;
    else if (meridiem === 'am' && timeHour === 12) timeHour = 0;
    else if (!meridiem && timeHour < 12) {
      const resolved = resolveAmbiguousHour(timeHour);
      timeHour = resolved.hour;
      isAmbiguous = resolved.isAmbiguous;
    }
    hasTime = true;
    timeLabel = formatTimeLabel(timeHour, timeMinute);
    consumed.push(fullTimeMatch[0]);
    if (fullTimeMatch[3]) {
      const withAt = text.match(new RegExp(`\\bat\\s+${fullTimeMatch[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'));
      if (withAt) consumed.push(withAt[0]);
    }
  } else if (shortTimeAmPmMatch) {
    timeHour = parseInt(shortTimeAmPmMatch[1]);
    const meridiem = shortTimeAmPmMatch[2];
    if (meridiem === 'pm' && timeHour !== 12) timeHour += 12;
    else if (meridiem === 'am' && timeHour === 12) timeHour = 0;
    hasTime = true;
    timeLabel = formatTimeLabel(timeHour, 0);
    consumed.push(shortTimeAmPmMatch[0]);
    const withAt = text.match(new RegExp(`\\bat\\s+${shortTimeAmPmMatch[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'));
    if (withAt) consumed.push(withAt[0]);
  } else if (atBareMatch) {
    const h = parseInt(atBareMatch[1]);
    const resolved = resolveAmbiguousHour(h);
    timeHour = resolved.hour;
    timeMinute = 0;
    isAmbiguous = resolved.isAmbiguous;
    hasTime = true;
    timeLabel = formatTimeLabel(timeHour, 0);
    assumption = `Assuming ${timeLabel}`;
    consumed.push(atBareMatch[0]);
  } else if (bareFinalNumber) {
    const h = parseInt(bareFinalNumber[1]);
    if (h >= 1 && h <= 12) {
      const resolved = resolveAmbiguousHour(h);
      timeHour = resolved.hour;
      timeMinute = 0;
      isAmbiguous = resolved.isAmbiguous;
      hasTime = true;
      timeLabel = formatTimeLabel(timeHour, 0);
      assumption = `Assuming ${timeLabel}`;
      consumed.push(bareFinalNumber[0]);
    }
  }

  // Handle "at X" prefix consumed around time tokens
  const atPrefix = text.match(/\bat\s+(?=\d)/i);
  if (atPrefix && !atBareMatch) consumed.push(atPrefix[0].trim());

  if (!parsedDate && !hasTime) return null;

  // ── 3. Build Date object with time ────────────────────────────────────────

  if (!parsedDate) {
    // No date — check if time is in the future today; else use tomorrow
    const candidate = today();
    candidate.setHours(timeHour, timeMinute, 0, 0);
    parsedDate = candidate > new Date() ? candidate : addDays(today(), 1);
    dateLabel = formatDateLabel(parsedDate);
  }

  const resultDate = new Date(parsedDate);
  if (hasTime) {
    resultDate.setHours(timeHour, timeMinute, 0, 0);
  }

  if (isAmbiguous && !assumption) {
    assumption = `Assuming ${timeLabel}`;
  }

  return {
    date: resultDate,
    dateText: dateLabel,
    timeText: hasTime ? timeLabel : '',
    hasTime,
    isAmbiguous,
    assumption,
    consumedPatterns: consumed,
  };
}

/**
 * Convert a Date to ISO 8601 with local timezone offset.
 * e.g. "2026-06-07T17:00:00+05:00"
 */
export function toLocalISOString(d: Date): string {
  const offset = -d.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const pad = (n: number) => String(Math.abs(n)).padStart(2, '0');
  const hh = pad(Math.floor(Math.abs(offset) / 60));
  const mm = pad(Math.abs(offset) % 60);
  const yyyy = d.getFullYear();
  const mo = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const HH = pad(d.getHours());
  const MM = pad(d.getMinutes());
  const SS = pad(d.getSeconds());
  return `${yyyy}-${mo}-${dd}T${HH}:${MM}:${SS}${sign}${hh}:${mm}`;
}

/**
 * Format date as "YYYY-MM-DD" for all-day events.
 */
export function toDateString(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
