import { describe, it, expect, beforeAll } from 'vitest';
import { parseEventText, isDraftSubmittable } from '../../src/renderer/src/parser/parseEventText';

// All test cases from §16 of the implementation plan

describe('parseEventText', () => {

  describe('high confidence cases', () => {
    it('cricket tomorrow 5pm → title=Cricket, time=5pm, duration=60, confidence=high', () => {
      const draft = parseEventText('cricket tomorrow 5pm');
      expect(draft.title).toBe('Cricket');
      expect(draft.dateText).toBe('Tomorrow');
      expect(draft.timeText).toContain('5:00 PM');
      expect(draft.durationMinutes).toBe(60);
      expect(draft.confidence).toBe('high');
      expect(draft.missingFields).toHaveLength(0);
      expect(isDraftSubmittable(draft)).toBe(true);
    });

    it('quiz monday 9am → title=Quiz, time=9am, duration=60, confidence=high', () => {
      const draft = parseEventText('quiz monday 9am');
      expect(draft.title).toBe('Quiz');
      expect(draft.timeText).toContain('9:00 AM');
      expect(draft.durationMinutes).toBe(60);
      expect(draft.confidence).toBe('high');
    });

    it('gym today 7pm for 45m → title=Gym, duration=45, confidence=high', () => {
      const draft = parseEventText('gym today 7pm for 45m');
      expect(draft.title).toBe('Gym');
      expect(draft.durationMinutes).toBe(45);
      expect(draft.confidence).toBe('high');
    });

    it('meeting tomorrow 6pm for 30 min → title=Meeting, duration=30', () => {
      const draft = parseEventText('meeting tomorrow 6pm for 30 min');
      expect(draft.title).toBe('Meeting');
      expect(draft.durationMinutes).toBe(30);
      expect(draft.confidence).toBe('high');
    });

    it('dinner tonight 8pm → title=Dinner, date=Today', () => {
      const draft = parseEventText('dinner tonight 8pm');
      expect(draft.title).toBe('Dinner');
      expect(draft.dateText).toBe('Today');
      expect(draft.confidence).toBe('high');
    });
  });

  describe('for-keyword title extraction (§15.7)', () => {
    it('meeting tomorrow 6pm for standup → title=Standup', () => {
      const draft = parseEventText('meeting tomorrow 6pm for standup');
      expect(draft.title).toBe('Standup');
      expect(draft.confidence).toBe('high');
    });

    it('call with Ali friday 4pm → title=Call with Ali', () => {
      const draft = parseEventText('call with Ali friday 4pm');
      expect(draft.title).toMatch(/call with ali/i);
      expect(draft.confidence).toBe('high');
    });
  });

  describe('missing field handling', () => {
    it('meeting tomorrow → missingFields includes time', () => {
      const draft = parseEventText('meeting tomorrow');
      expect(draft.missingFields).toContain('time');
      expect(draft.confidence).toBe('low');
      expect(isDraftSubmittable(draft)).toBe(false);
    });

    it('missing time blocks submission', () => {
      const draft = parseEventText('quiz thursday');
      expect(isDraftSubmittable(draft)).toBe(false);
    });
  });

  describe('ambiguous time handling (§15.5)', () => {
    it('meeting at 6 → infers 6:00 PM, medium confidence', () => {
      const draft = parseEventText('meeting at 6');
      expect(draft.timeText).toContain('6:00 PM');
      expect(draft.assumptions).toContain('Assuming 6:00 PM');
      expect(draft.confidence).toBe('medium');
    });

    it('hour 1–7 → PM', () => {
      const draft = parseEventText('gym tomorrow 3');
      expect(draft.timeText).toContain('3:00 PM');
    });

    it('hour 8–11 → AM', () => {
      const draft = parseEventText('gym tomorrow 9');
      expect(draft.timeText).toContain('9:00 AM');
    });
  });

  describe('all-day handling (§15.6)', () => {
    it('Eid holiday on June 17 → missing time, all-day option available', () => {
      const draft = parseEventText('Eid holiday on June 17');
      expect(draft.title).toMatch(/eid holiday/i);
      expect(draft.missingFields).toContain('time');
      expect(isDraftSubmittable(draft)).toBe(false);
    });

    it('forceAllDay=true → isAllDay=true, allDayStartDate set', () => {
      const draft = parseEventText('Eid holiday on June 17', { forceAllDay: true });
      expect(draft.isAllDay).toBe(true);
      expect(draft.allDayStartDate).toBeTruthy();
      expect(draft.allDayEndDate).toBeTruthy();
      expect(isDraftSubmittable(draft)).toBe(true);
    });
  });

  describe('duration formats', () => {
    it('for 1h → 60 minutes', () => {
      const draft = parseEventText('gym today 7pm for 1h');
      expect(draft.durationMinutes).toBe(60);
    });

    it('for 1 hour → 60 minutes', () => {
      const draft = parseEventText('gym today 7pm for 1 hour');
      expect(draft.durationMinutes).toBe(60);
    });

    it('for 90m → 90 minutes', () => {
      const draft = parseEventText('gym today 7pm for 90m');
      expect(draft.durationMinutes).toBe(90);
    });

    it('no duration → defaults to 60 minutes', () => {
      const draft = parseEventText('cricket tomorrow 5pm');
      expect(draft.durationMinutes).toBe(60);
    });
  });

  describe('date formats', () => {
    it('supports "June 12" format', () => {
      const draft = parseEventText('class June 12 at 10am');
      expect(draft.dateText).toBeTruthy();
      expect(draft.title).toMatch(/class/i);
    });
  });
});
