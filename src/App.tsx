import { useState, useEffect } from 'react';
import { AppState } from './types';
import { DesktopWrapper } from './components/DesktopWrapper';
import { Onboarding } from './components/Onboarding';
import { QuickPalette } from './components/QuickPalette';
import { SettingsWindow } from './components/SettingsWindow';
import { Dialogs, SuccessToast } from './components/Modals';

export default function App() {
  const [screen, setScreen] = useState<AppState>('onboarding');
  const [toastType, setToastType] = useState<'success' | 'connected' | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+K or Cmd+Shift+K
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (screen === 'palette') {
          setScreen('idle');
        } else {
          setScreen('palette');
          setToastType(null);
        }
      }
      
      // Escape to close palette
      if (e.key === 'Escape' && screen === 'palette') {
        setScreen('idle');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen]);

  return (
    <DesktopWrapper currentState={screen} setScreen={setScreen}>
      {screen === 'onboarding' && <Onboarding setScreen={(s) => {
         setScreen(s);
         setToastType('connected');
         setTimeout(() => setToastType(null), 4000);
      }} />}
      
      {screen === 'palette' && (
         <QuickPalette setScreen={setScreen} showSuccess={() => {
            setScreen('idle');
            setToastType('success');
            setTimeout(() => setToastType(null), 4000);
         }} />
      )}
      
      {screen === 'settings' && <SettingsWindow setScreen={setScreen} />}
      
      {(screen === 'conflict' || screen === 'tray') && (
         <Dialogs state={screen} setScreen={setScreen} />
      )}
      
      {toastType && <SuccessToast 
         setScreen={setScreen} 
         message={toastType === 'connected' ? "Connected" : undefined}
         subtext={toastType === 'connected' ? "Google Calendar is linked. Use Ctrl+Shift+K to open." : undefined}
      />}
    </DesktopWrapper>
  );
}
