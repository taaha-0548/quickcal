import { contextBridge, ipcRenderer } from 'electron';

/**
 * Preload script — exposes a narrow, safe API to the renderer via contextBridge.
 * No raw Node.js or Electron APIs are exposed.
 * The renderer calls window.quickcal.*
 */
contextBridge.exposeInMainWorld('quickcal', {
  calendar: {
    createEvent: (draft: unknown) =>
      ipcRenderer.invoke('calendar:createEvent', draft),

    deleteEvent: (calendarId: string, eventId: string) =>
      ipcRenderer.invoke('calendar:deleteEvent', calendarId, eventId),

    listCalendars: () =>
      ipcRenderer.invoke('calendar:listCalendars'),
  },

  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (settings: unknown) => ipcRenderer.invoke('settings:update', settings),
  },

  app: {
    hideQuickAdd: () => ipcRenderer.invoke('app:hideQuickAdd'),
    showSettings: () => ipcRenderer.invoke('app:showSettings'),
    playSuccessSound: () => ipcRenderer.invoke('app:playSuccessSound'),
    showContextMenu: () => ipcRenderer.invoke('app:showContextMenu'),
    minimize: () => ipcRenderer.invoke('app:minimize'),
    close: () => ipcRenderer.invoke('app:close'),

    onAuthReauthRequired: (callback: () => void) => {
      const handler = () => callback();
      ipcRenderer.on('auth:reauth-required', handler);
      return () => ipcRenderer.removeListener('auth:reauth-required', handler);
    },

    onWindowFocused: (callback: () => void) => {
      const handler = () => callback();
      ipcRenderer.on('app:window-focused', handler);
      return () => ipcRenderer.removeListener('app:window-focused', handler);
    },
  },

  auth: {
    connectGoogle: () => ipcRenderer.invoke('auth:connectGoogle'),
    disconnectGoogle: () => ipcRenderer.invoke('auth:disconnectGoogle'),
    getAuthState: () => ipcRenderer.invoke('auth:getAuthState'),
  },
});
