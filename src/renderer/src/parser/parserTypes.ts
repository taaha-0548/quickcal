export type ParsedEventDraft = {
  rawText: string;

  title: string | null;
  dateText: string | null;
  timeText: string | null;

  isAllDay: boolean;

  startDateTime: string | null;   // ISO 8601 with offset, e.g. "2026-06-07T17:00:00+05:00"
  endDateTime: string | null;

  allDayStartDate: string | null; // "YYYY-MM-DD"
  allDayEndDate: string | null;   // "YYYY-MM-DD" (exclusive, per Google Calendar)

  durationMinutes: number | null;

  calendarId: string;
  timezone: string;

  description: string | null;     // always null in MVP parser; reserved for future use
  location: string | null;        // always null in MVP parser; reserved for future use

  confidence: 'high' | 'medium' | 'low';
  assumptions: string[];
  missingFields: Array<'title' | 'date' | 'time'>;
};

export type CalendarEventDraft = {
  title: string;
  isAllDay: boolean;

  startDateTime?: string;
  endDateTime?: string;

  allDayStartDate?: string;
  allDayEndDate?: string;

  calendarId: string;
  timezone: string;

  description?: string | null;
  location?: string | null;
};

export type CreateEventResult = {
  success: boolean;
  calendarId?: string;
  googleEventId?: string;
  htmlLink?: string;
  title?: string;
  start?: string;
  end?: string;
  isAllDay?: boolean;
  error?: string;
  message?: string;
};

export type CalendarListItem = {
  id: string;
  summary: string;
  primary?: boolean;
};

export type AuthState = {
  connected: boolean;
  email?: string;
};

export type AuthResult = {
  success: boolean;
  email?: string;
  error?: string;
};

export type UserSettings = {
  defaultCalendarId: string;
  defaultCalendarName: string;
  defaultDurationMinutes: number;
  shortcut: string;
  soundEnabled: boolean;
  minimizeToTray: boolean;
  startOnLogin: boolean;
  timezone: string;
  hasCompletedOnboarding: boolean;
  hasSeenTrayHint: boolean;
  reduceMotion: boolean;
};
