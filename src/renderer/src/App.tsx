import { useState, useEffect } from 'react';
import { AppState } from './types';
import { DesktopWrapper } from './components/DesktopWrapper';
import { Onboarding } from './components/Onboarding';
import { QuickPalette } from './components/QuickPalette';
import { SettingsWindow } from './components/SettingsWindow';
import { Dialogs, SuccessToast } from './components/Modals';
import { Splash } from './components/Splash';

export type ToastData = {
  type: 'success' | 'connected';
  title?: string;
  timeRange?: string;
  googleEventId?: string;
  calendarId?: string;
} | null;

export default function App() {
  const [screen, setScreen] = useState<AppState>('splash');
  const [toast, setToast] = useState<ToastData>(null);
  const [settings, setSettings] = useState<any>(null);
  const [splashFinished, setSplashFinished] = useState(false);

  const showSuccessToast = (data: Omit<NonNullable<ToastData>, 'type'>) => {
    setToast({ type: 'success', ...data });
    setTimeout(() => setToast(null), 5000);
  };

  const showConnectedToast = () => {
    setToast({ type: 'connected' });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch settings on load
  useEffect(() => {
    if (!window.quickcal) {
      console.warn('[QuickCal] window.quickcal is not defined. Falling back to mock settings.');
      setSettings({
        hasCompletedOnboarding: false,
      });
      return;
    }
    window.quickcal.settings.get().then((s) => {
      setSettings(s);
    });
  }, []);

  // Listen to window focus to show the appropriate screen (either palette or onboarding)
  useEffect(() => {
    if (!window.quickcal) return;
    const unsubscribe = window.quickcal.app.onWindowFocused(() => {
      // Re-fetch settings on window show to ensure we have the absolute latest state
      window.quickcal.settings.get().then((s) => {
        setSettings(s);
        // If query param is 'settings', keep settings screen
        const params = new URLSearchParams(window.location.search);
        if (params.get('window') === 'settings') {
          setScreen('settings');
          return;
        }

        if (s.hasCompletedOnboarding) {
          setScreen('palette');
        } else {
          setScreen('onboarding');
        }
      });
    });
    return unsubscribe;
  }, []);

  // Transition screen when splash completes and settings are loaded
  useEffect(() => {
    if (splashFinished && settings) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('window') === 'settings') {
        setScreen('settings');
        return;
      }

      if (settings.hasCompletedOnboarding) {
        setScreen('palette');
      } else {
        setScreen('onboarding');
      }
    }
  }, [splashFinished, settings]);

  // Hide the window if transitioning to 'idle'
  useEffect(() => {
    if (screen === 'idle' && window.quickcal) {
      window.quickcal.app.hideQuickAdd();
    }
  }, [screen]);

  // Listen for escape or shortcut when palette is active
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (screen === 'palette') {
          setScreen('idle');
        } else if (screen === 'idle') {
          // If we were idle, go back to palette or onboarding
          if (settings?.hasCompletedOnboarding) {
            setScreen('palette');
          } else {
            setScreen('onboarding');
          }
          setToast(null);
        }
      }
      if (e.key === 'Escape' && screen === 'palette') {
        setScreen('idle');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, settings]);

  // Listen for right-click context menu (Minimize/Close)
  useEffect(() => {
    if (!window.quickcal) return;
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      window.quickcal.app.showContextMenu();
    };
    window.addEventListener('contextmenu', handleContextMenu);
    return () => window.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  // Listen for auth:reauth-required from main process
  useEffect(() => {
    if (!window.quickcal) return;
    const unsubscribe = window.quickcal.app.onAuthReauthRequired(() => {
      setScreen('onboarding');
    });
    return unsubscribe;
  }, []);

  return (
    <DesktopWrapper>
      {screen === 'splash' && (
        <Splash onComplete={() => setSplashFinished(true)} />
      )}

      {screen === 'onboarding' && (
        <Onboarding
          setScreen={(s) => {
            setScreen(s);
            showConnectedToast();
          }}
        />
      )}

      {screen === 'palette' && (
        <QuickPalette
          setScreen={setScreen}
          showSuccess={showSuccessToast}
        />
      )}

      {screen === 'settings' && <SettingsWindow setScreen={setScreen} />}

      {(screen === 'conflict' || screen === 'tray') && (
        <Dialogs state={screen} setScreen={setScreen} />
      )}

      {toast && (
        <SuccessToast
          toast={toast}
          setScreen={setScreen}
          onDismiss={() => setToast(null)}
        />
      )}
    </DesktopWrapper>
  );
}
