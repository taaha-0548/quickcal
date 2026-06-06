import type { ParsedEventDraft } from './parserTypes';

/**
 * Compute confidence level from a parsed draft (§15.4 of implementation plan).
 */
export function computeConfidence(
  draft: Pick<ParsedEventDraft, 'title' | 'startDateTime' | 'allDayStartDate' | 'isAllDay' | 'missingFields' | 'assumptions'>,
): 'high' | 'medium' | 'low' {
  const missing = draft.missingFields;

  // Low confidence: missing critical fields
  if (missing.includes('title') || missing.includes('date') || missing.includes('time')) {
    return 'low';
  }

  // Low confidence: no valid datetime could be built
  if (!draft.startDateTime && !draft.allDayStartDate) {
    return 'low';
  }

  // Medium confidence: assumptions were made
  if (draft.assumptions.length > 0) {
    return 'medium';
  }

  // Medium confidence: all-day was inferred/accepted
  if (draft.isAllDay) {
    return 'medium';
  }

  // High confidence: title, date, time all exist and no assumptions
  return 'high';
}
