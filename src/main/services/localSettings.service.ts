import Store from 'electron-store';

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

type StoreSchema = UserSettings & {
  lastCreatedEvent: {
    calendarId: string;
    eventId: string;
    title: string;
    start: string;
    end: string;
    createdAt: string;
  } | null;
};

const DEFAULT_SETTINGS: StoreSchema = {
  defaultCalendarId: 'primary',
  defaultCalendarName: 'Primary',
  defaultDurationMinutes: 60,
  shortcut: 'CommandOrControl+Shift+K',
  soundEnabled: true,
  minimizeToTray: true,
  startOnLogin: false,
  timezone: '',
  hasCompletedOnboarding: false,
  hasSeenTrayHint: false,
  reduceMotion: false,
  lastCreatedEvent: null,
};

const store = new Store<StoreSchema>({
  defaults: DEFAULT_SETTINGS,
  name: 'quickcal-settings',
});

export const settingsService = {
  get(): UserSettings {
    // Auto-detect and persist timezone on first run
    if (!store.get('timezone')) {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Karachi';
      store.set('timezone', tz);
    }

    return {
      defaultCalendarId: store.get('defaultCalendarId'),
      defaultCalendarName: store.get('defaultCalendarName'),
      defaultDurationMinutes: store.get('defaultDurationMinutes'),
      shortcut: store.get('shortcut'),
      soundEnabled: store.get('soundEnabled'),
      minimizeToTray: store.get('minimizeToTray'),
      startOnLogin: store.get('startOnLogin'),
      timezone: store.get('timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Karachi',
      hasCompletedOnboarding: store.get('hasCompletedOnboarding'),
      hasSeenTrayHint: store.get('hasSeenTrayHint'),
      reduceMotion: store.get('reduceMotion'),
    };
  },

  update(partial: Partial<UserSettings>): UserSettings {
    for (const [key, value] of Object.entries(partial)) {
      store.set(key as keyof StoreSchema, value as StoreSchema[keyof StoreSchema]);
    }
    return this.get();
  },

  // ── Undo state ─────────────────────────────────────────────────────────────

  getLastCreatedEvent(): StoreSchema['lastCreatedEvent'] {
    return store.get('lastCreatedEvent') ?? null;
  },

  setLastCreatedEvent(event: NonNullable<StoreSchema['lastCreatedEvent']>): void {
    store.set('lastCreatedEvent', event);
  },

  clearLastCreatedEvent(): void {
    store.set('lastCreatedEvent', null);
  },
};
