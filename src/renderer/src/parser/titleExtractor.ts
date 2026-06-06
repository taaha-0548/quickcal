/**
 * Title extractor — removes date, time, duration, and filler tokens from input
 * to isolate the event title.
 *
 * Rules (from §15.7 and §15.8 of implementation plan):
 *
 * 1. If "for <duration>" → strip duration, title is remainder
 * 2. If "<generic-word> <date> <time> for <non-duration>" → title is text after "for"
 * 3. Otherwise: title = all text minus date/time/duration tokens, trimmed, title-cased
 */

/** Generic event words that can be replaced by "for <title>" */
const GENERIC_EVENT_WORDS = new Set([
  'meeting', 'call', 'event', 'session', 'appointment', 'reminder',
]);

const FILLER_WORDS = new Set([
  'on', 'at', 'in', 'the', 'a', 'an',
]);

export function extractTitle(
  rawText: string,
  consumedPatterns: string[], // date/time/duration tokens already parsed
): string | null {
  let text = rawText;

  // ── Step 1: Handle "for <X>" pattern ────────────────────────────────────
  const forMatch = text.match(/\bfor\s+(.+)$/i);
  if (forMatch) {
    const afterFor = forMatch[1].trim();
    // Check if what follows "for" is a duration token
    const isDuration = /^(\d+(?:\.\d+)?)\s*(?:h(?:ours?)?|m(?:in(?:utes?)?)?)/.test(afterFor) ||
      /^\d+\s*(?:min(?:utes?)?|hours?)/.test(afterFor);

    if (!isDuration) {
      // "for X" is a title context — does left side have a generic event word + date/time?
      const leftSide = text.slice(0, forMatch.index || 0).toLowerCase();
      const hasGenericWord = [...GENERIC_EVENT_WORDS].some(w => leftSide.includes(w));
      const hasDateOrTime = consumedPatterns.length > 0;

      if (hasGenericWord && hasDateOrTime) {
        // Title is the text after "for"
        return titleCase(afterFor);
      }
    }
  }

  // ── Step 2: Remove consumed date/time/duration patterns ─────────────────
  // Sort by length descending to avoid partial-match removal
  const sorted = [...consumedPatterns].sort((a, b) => b.length - a.length);
  for (const pattern of sorted) {
    // Escape regex special chars and remove whole-word matches
    const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    text = text.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '');
  }

  // ── Step 3: Remove "for <duration>" leftovers ────────────────────────────
  text = text.replace(/\bfor\s+\d+(?:\.\d+)?\s*(?:h(?:ours?)?|m(?:in(?:utes?)?)?)?\b/gi, '');

  // ── Step 4: Remove standalone filler words ───────────────────────────────
  // Only remove leading/trailing fillers, not mid-title ones like "with"
  text = text.replace(/^(?:on|at|in|the|a|an)\s+/i, '');
  text = text.replace(/\s+(?:on|at|in)\s*$/i, '');

  // ── Step 5: Collapse whitespace, trim ────────────────────────────────────
  text = text.replace(/\s{2,}/g, ' ').trim();

  if (!text) return null;
  return titleCase(text);
}

function titleCase(str: string): string {
  return str
    .split(' ')
    .map((word, i) => {
      if (i > 0 && FILLER_WORDS.has(word.toLowerCase())) return word.toLowerCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}
