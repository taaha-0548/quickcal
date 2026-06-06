/**
 * Global type declarations for window.quickcal — the IPC surface
 * exposed by the preload script via contextBridge.
 */

import type { CalendarEventDraft, CreateEventResult, CalendarListItem, AuthState, AuthResult, UserSettings } from './parser/parserTypes';

declare global {
  interface Window {
    quickcal: {
      calendar: {
        createEvent: (draft: CalendarEventDraft) => Promise<CreateEventResult>;
        deleteEvent: (calendarId: string, eventId: string) => Promise<void>;
        listCalendars: () => Promise<CalendarListItem[]>;
      };

      settings: {
        get: () => Promise<UserSettings>;
        update: (settings: Partial<UserSettings>) => Promise<UserSettings>;
      };

      app: {
        hideQuickAdd: () => Promise<void>;
        showSettings: () => Promise<void>;
        playSuccessSound: () => Promise<void>;
        showContextMenu: () => Promise<void>;
        minimize: () => Promise<void>;
        close: () => Promise<void>;
        onAuthReauthRequired: (callback: () => void) => () => void;
        onWindowFocused: (callback: () => void) => () => void;
      };

      auth: {
        connectGoogle: () => Promise<AuthResult>;
        disconnectGoogle: () => Promise<void>;
        getAuthState: () => Promise<AuthState>;
      };
    };
  }
}

export {};
