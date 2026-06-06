/**
 * parseEventText — main entry point for the QuickCal parser.
 *
 * Takes raw user input (e.g. "cricket tomorrow 5pm") and returns a
 * fully structured ParsedEventDraft.
 *
 * This is deterministic and rule-based. No AI.
 */

import { ParsedEventDraft } from './parserTypes';
import { parseDateTimeFromText, toLocalISOString, toDateString } from './dateTimeParser';
import { parseDuration, forTokenIsDuration } from './durationParser';
import { extractTitle } from './titleExtractor';
import { computeConfidence } from './confidence';

const DEFAULT_DURATION_MINUTES = 60;

export function parseEventText(
  rawText: string,
  options: {
    defaultCalendarId?: string;
    defaultDurationMinutes?: number;
    timezone?: string;
    forceAllDay?: boolean; // user explicitly clicked "Make all-day"
  } = {},
): ParsedEventDraft {
  const {
    defaultCalendarId = 'primary',
    defaultDurationMinutes = DEFAULT_DURATION_MINUTES,
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Karachi',
    forceAllDay = false,
  } = options;

  const text = rawText.trim();
  const assumptions: string[] = [];
  const missingFields: Array<'title' | 'date' | 'time'> = [];

  // ── 1. Parse date and time ───────────────────────────────────────────────

  const dtResult = parseDateTimeFromText(text);
  const consumedPatterns = dtResult?.consumedPatterns ?? [];

  // ── 2. Parse duration ────────────────────────────────────────────────────

  // Check for "for <X>" — determine if it's a duration or title context
  const forMatch = text.match(/\bfor\s+(.+)$/i);
  let durationMinutes: number | null = null;
  let durationConsumed: string | null = null;

  if (forMatch) {
    const afterFor = forMatch[1].trim();
    if (forTokenIsDuration(afterFor)) {
      // Parse as duration
      const durResult = parseDuration(`for ${afterFor}`);
      if (durResult) {
        durationMinutes = durResult.minutes;
        durationConsumed = durResult.consumedText;
        consumedPatterns.push(durResult.consumedText);
      }
    }
    // If not duration, title extractor will handle "for <title>" separately
  } else {
    // Try standalone duration patterns (e.g. "1h", "30m" without "for")
    const durResult = parseDuration(text);
    if (durResult) {
      durationMinutes = durResult.minutes;
      consumedPatterns.push(durResult.consumedText);
    }
  }

  if (durationMinutes === null) {
    durationMinutes = defaultDurationMinutes;
    // Don't add to assumptions — defaulting duration is expected
  }

  // ── 3. Extract title ─────────────────────────────────────────────────────

  const title = extractTitle(text, consumedPatterns);

  // ── 4. Build datetime strings ────────────────────────────────────────────

  let startDateTime: string | null = null;
  let endDateTime: string | null = null;
  let allDayStartDate: string | null = null;
  let allDayEndDate: string | null = null;
  let isAllDay = forceAllDay;
  let dateText: string | null = dtResult?.dateText ?? null;
  let timeText: string | null = dtResult?.hasTime ? (dtResult?.timeText ?? null) : null;

  if (dtResult) {
    if (dtResult.isAmbiguous && dtResult.assumption) {
      assumptions.push(dtResult.assumption);
    }

    if (forceAllDay) {
      // User explicitly chose all-day
      isAllDay = true;
      allDayStartDate = toDateString(dtResult.date);
      // Google Calendar exclusive end date — add 1 day
      const endDate = new Date(dtResult.date);
      endDate.setDate(endDate.getDate() + 1);
      allDayEndDate = toDateString(endDate);
    } else if (dtResult.hasTime) {
      // Normal timed event
      const start = new Date(dtResult.date);
      startDateTime = toLocalISOString(start);

      const end = new Date(start);
      end.setMinutes(end.getMinutes() + (durationMinutes ?? DEFAULT_DURATION_MINUTES));
      endDateTime = toLocalISOString(end);
    }
    // If !forceAllDay && !dtResult.hasTime → leave isAllDay=false, no datetime built.
    // missingFields will include 'time' (handled below), blocking submission.
  }

  // ── 5. Determine missing fields ──────────────────────────────────────────

  if (!title) missingFields.push('title');
  if (!dtResult) {
    missingFields.push('date');
    missingFields.push('time');
  } else if (!dtResult.hasTime && !isAllDay && !forceAllDay) {
    missingFields.push('time');
  }

  // ── 6. Compute confidence ────────────────────────────────────────────────

  const draft: ParsedEventDraft = {
    rawText: text,
    title,
    dateText,
    timeText,
    isAllDay,
    startDateTime,
    endDateTime,
    allDayStartDate,
    allDayEndDate,
    durationMinutes,
    calendarId: defaultCalendarId,
    timezone,
    description: null,
    location: null,
    confidence: 'low', // will be computed
    assumptions,
    missingFields,
  };

  draft.confidence = computeConfidence(draft);

  return draft;
}

/**
 * Check if a draft is valid to submit (no missing required fields).
 */
export function isDraftSubmittable(draft: ParsedEventDraft): boolean {
  return draft.missingFields.length === 0 &&
    draft.title !== null &&
    (
      (draft.isAllDay && draft.allDayStartDate !== null) ||
      (!draft.isAllDay && draft.startDateTime !== null && draft.endDateTime !== null)
    );
}
