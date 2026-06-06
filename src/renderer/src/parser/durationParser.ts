/**
 * Duration parser — extracts duration in minutes from natural language text.
 * Returns { minutes, consumedText } or null if no duration found.
 *
 * Supported formats:
 *   30m, 45m, 1h, 2h, 1 hour, 2 hours, 30 min, 45 minutes,
 *   for 30m, for 1 hour, for 45 minutes
 */

export type DurationMatch = {
  minutes: number;
  consumedText: string; // the matched text to remove from input
};

const DURATION_PATTERNS: Array<{ pattern: RegExp; toMinutes: (m: RegExpMatchArray) => number }> = [
  // "for 1 hour 30 minutes" or "for 1h30m" — compound
  {
    pattern: /\bfor\s+(\d+)\s*h(?:ours?)?\s*(\d+)\s*m(?:in(?:utes?)?)?\b/i,
    toMinutes: (m) => parseInt(m[1]) * 60 + parseInt(m[2]),
  },
  // "for 1.5 hours"
  {
    pattern: /\bfor\s+(\d+(?:\.\d+)?)\s*h(?:ours?)?\b/i,
    toMinutes: (m) => Math.round(parseFloat(m[1]) * 60),
  },
  // "for 30 minutes" / "for 30 min"
  {
    pattern: /\bfor\s+(\d+)\s*m(?:in(?:utes?)?)?\b/i,
    toMinutes: (m) => parseInt(m[1]),
  },
  // "1h30m" standalone
  {
    pattern: /\b(\d+)h(\d+)m\b/i,
    toMinutes: (m) => parseInt(m[1]) * 60 + parseInt(m[2]),
  },
  // "1h" / "2 hours" / "1 hour" standalone
  {
    pattern: /\b(\d+(?:\.\d+)?)\s*h(?:ours?)?\b/i,
    toMinutes: (m) => Math.round(parseFloat(m[1]) * 60),
  },
  // "30m" / "30 min" / "30 minutes" standalone
  {
    pattern: /\b(\d+)\s*m(?:in(?:utes?)?)?\b/i,
    toMinutes: (m) => parseInt(m[1]),
  },
];

export function parseDuration(text: string): DurationMatch | null {
  for (const { pattern, toMinutes } of DURATION_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const minutes = toMinutes(match);
      if (minutes > 0 && minutes <= 1440) { // sanity: 1 min – 24 hours
        return { minutes, consumedText: match[0] };
      }
    }
  }
  return null;
}

/**
 * Check whether a token after "for" looks like a duration (not a title description).
 * e.g. "for 45m" → true, "for standup" → false
 */
export function forTokenIsDuration(tokenAfterFor: string): boolean {
  return /^\d/.test(tokenAfterFor.trim()) ||
    /^(?:\d+(?:\.\d+)?)\s*(?:h(?:ours?)?|m(?:in(?:utes?)?)?)/i.test(tokenAfterFor.trim());
}
