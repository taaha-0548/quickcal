import { app, BrowserWindow, globalShortcut, ipcMain, Menu, Tray, shell, nativeImage } from 'electron';
import path from 'path';
import { settingsService } from './services/localSettings.service';

let quickAddWindow: BrowserWindow | null = null;
let settingsWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

const IS_DEV = !app.isPackaged;

// ── Window creation ──────────────────────────────────────────────────────────

function createQuickAddWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 580,
    height: 480,
    frame: false,
    transparent: true,
    resizable: true, // Enable window resizing
    minWidth: 380,
    minHeight: 250,
    maxWidth: 800,
    maxHeight: 700,
    center: true,
    skipTaskbar: false, // Show in taskbar
    alwaysOnTop: true,
    show: false,
    hasShadow: false, // Fixes white top bar artifact on Windows for transparent windows
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.removeMenu(); // Remove default Electron menu bar to clear fallback titlebars

  if (IS_DEV) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  win.once('ready-to-show', () => win.show());

  // Do not hide on blur so clicking outside doesn't dismiss it automatically
  // win.on('blur', () => {
  //   if (!settingsWindow || settingsWindow.isDestroyed()) {
  //     win.hide();
  //   }
  // });

  return win;
}

function createSettingsWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 680,
    height: 480,
    resizable: true,
    center: true,
    show: false,
    title: 'QuickCal Settings',
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.removeMenu(); // Remove default menu bar

  if (IS_DEV) {
    win.loadURL('http://localhost:5173?window=settings');
  } else {
    win.loadFile(path.join(__dirname, '../renderer/index.html'), { query: { window: 'settings' } });
  }

  win.once('ready-to-show', () => win.show());
  return win;
}

// ── Tray ──────────────────────────────────────────────────────────────────────

function createTray(): Tray {
  // Use a minimal icon — replace with actual asset in production
  const icon = nativeImage.createEmpty();
  const t = new Tray(icon);
  t.setToolTip('QuickCal');
  rebuildTrayMenu(t, false);
  return t;
}

function rebuildTrayMenu(t: Tray, shortcutPaused: boolean) {
  const menu = Menu.buildFromTemplate([
    {
      label: 'Open Quick Add',
      click: () => showQuickAdd(),
    },
    {
      label: 'Settings',
      click: () => showSettings(),
    },
    { type: 'separator' },
    {
      label: shortcutPaused ? 'Resume Shortcut' : 'Pause Shortcut',
      click: () => toggleShortcut(t),
    },
    { type: 'separator' },
    {
      label: 'Sign out',
      click: () => {
        // Token clearing will be wired in Milestone 5
        quickAddWindow?.webContents.send('auth:reauth-required');
      },
    },
    {
      label: 'Quit',
      click: () => app.quit(),
    },
  ]);
  t.setContextMenu(menu);
}

let shortcutRegistered = false;
let shortcutPausedState = false;

function toggleShortcut(t: Tray) {
  const settings = settingsService.get();
  if (shortcutPausedState) {
    registerShortcut(settings.shortcut);
    shortcutPausedState = false;
  } else {
    globalShortcut.unregisterAll();
    shortcutRegistered = false;
    shortcutPausedState = true;
  }
  rebuildTrayMenu(t, shortcutPausedState);
}

// ── Shortcut ──────────────────────────────────────────────────────────────────

function registerShortcut(accelerator: string): boolean {
  globalShortcut.unregisterAll();
  try {
    const ok = globalShortcut.register(accelerator, () => {
      showQuickAdd();
    });
    shortcutRegistered = ok;
    return ok;
  } catch {
    shortcutRegistered = false;
    return false;
  }
}

// ── Window helpers ────────────────────────────────────────────────────────────

function showQuickAdd() {
  if (!quickAddWindow || quickAddWindow.isDestroyed()) {
    quickAddWindow = createQuickAddWindow();
  }
  quickAddWindow.show();
  quickAddWindow.focus();
  quickAddWindow.webContents.send('app:window-focused');
}

function showSettings() {
  if (!settingsWindow || settingsWindow.isDestroyed()) {
    settingsWindow = createSettingsWindow();
  }
  settingsWindow.show();
  settingsWindow.focus();
}

// ── IPC Handlers ──────────────────────────────────────────────────────────────

function registerIpcHandlers() {
  // Settings
  ipcMain.handle('settings:get', () => settingsService.get());
  ipcMain.handle('settings:update', (_, partial) => settingsService.update(partial));

  // App control
  ipcMain.handle('app:hideQuickAdd', () => quickAddWindow?.hide());
  ipcMain.handle('app:showSettings', () => showSettings());
  ipcMain.handle('app:playSuccessSound', () => {
    // Sound will be wired in Milestone 9 (Polish)
    // For now this is a no-op
  });
  ipcMain.handle('app:minimize', () => quickAddWindow?.minimize());
  ipcMain.handle('app:close', () => quickAddWindow?.hide());
  ipcMain.handle('app:showContextMenu', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return;
    const menu = Menu.buildFromTemplate([
      {
        label: 'Minimize',
        click: () => win.minimize(),
      },
      {
        label: 'Close QuickCal',
        click: () => app.quit(),
      },
    ]);
    menu.popup({ window: win });
  });

  // Auth — stubs until Milestone 5
  ipcMain.handle('auth:getAuthState', () => ({ connected: false }));
  ipcMain.handle('auth:connectGoogle', async () => {
    // Full OAuth implementation in Milestone 5
    // Returns success for dev/prototype mode
    return { success: true, email: 'user@example.com' };
  });
  ipcMain.handle('auth:disconnectGoogle', async () => {
    // Token clearing in Milestone 5
  });

  // Calendar — stubs until Milestone 6
  ipcMain.handle('calendar:listCalendars', async () => {
    return [{ id: 'primary', summary: 'Primary', primary: true }];
  });

  ipcMain.handle('calendar:createEvent', async (_event, draft) => {
    // Full implementation in Milestone 6
    // Stub returns simulated success for dev mode
    console.log('[QuickCal] createEvent stub called with draft:', draft);
    return {
      success: true,
      calendarId: draft?.calendarId ?? 'primary',
      googleEventId: `stub-${Date.now()}`,
      title: draft?.title ?? 'Event',
      start: draft?.startDateTime ?? '',
      end: draft?.endDateTime ?? '',
      isAllDay: draft?.isAllDay ?? false,
    };
  });

  ipcMain.handle('calendar:deleteEvent', async (_event, calendarId, eventId) => {
    // Full implementation in Milestone 6
    console.log('[QuickCal] deleteEvent stub called:', calendarId, eventId);
  });
}

// ── App lifecycle ─────────────────────────────────────────────────────────────

app.whenReady().then(() => {
  registerIpcHandlers();

  quickAddWindow = createQuickAddWindow();
  tray = createTray();

  const settings = settingsService.get();
  const shortcutOk = registerShortcut(settings.shortcut);

  if (!shortcutOk) {
    console.warn(`[QuickCal] Could not register shortcut: ${settings.shortcut}`);
    // Shortcut conflict dialog will be shown on next quickAddWindow load
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      quickAddWindow = createQuickAddWindow();
    }
  });
});

// Handle close button — minimize to tray instead of quitting
app.on('before-quit', () => {
  globalShortcut.unregisterAll();
});

// On macOS, closing all windows should not quit the app
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Don't quit — app stays in tray
  }
});
