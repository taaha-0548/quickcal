import { useState } from 'react';
import { Calendar as CalendarIcon, Check, ChevronRight } from 'lucide-react';
import { Button, WindowControls } from './ui';
import { AppState } from '../types';

type OnboardingStep = 'welcome' | 'connecting' | 'done';

export function Onboarding({ setScreen }: { setScreen: (s: AppState) => void }) {
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async () => {
    setIsConnecting(true);
    setStep('connecting');
    try {
      if (window.quickcal?.auth) {
        const result = await window.quickcal.auth.connectGoogle();
        if (result.success) {
          setStep('done');
        } else {
          setStep('welcome');
        }
      } else {
        // Browser dev mode — simulate auth
        await new Promise((r) => setTimeout(r, 1200));
        setStep('done');
      }
    } catch {
      setStep('welcome');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDone = async () => {
    if (window.quickcal?.settings) {
      await window.quickcal.settings.update({ hasCompletedOnboarding: true });
    }
    setScreen('palette');
  };

  return (
    <div className="flex z-30 w-full h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 p-6 backdrop-blur-md relative" style={{ WebkitAppRegion: 'drag' } as any}>
      <div className="absolute top-4 right-4 z-50">
        <WindowControls />
      </div>

      {step === 'welcome' && (
        <>
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
            <CalendarIcon className="h-5.5 w-5.5" />
          </div>

          <h1 className="mb-2 text-xl font-semibold tracking-tight text-white leading-snug">
            Add events without opening Calendar.
          </h1>

          <p className="mb-6 text-neutral-400 text-xs leading-relaxed">
            QuickCal needs permission to create calendar events.
            Your events stay in Google Calendar.{' '}
            <span className="text-neutral-300 font-medium">QuickCal does not store your events in the cloud.</span>
          </p>

          <div className="flex flex-col gap-3">
            <Button
              onClick={handleConnect}
              disabled={isConnecting}
              className="w-full py-2.5 text-sm transition-transform active:scale-[0.98]"
              style={{ WebkitAppRegion: 'no-drag' } as any}
            >
              Connect Google Calendar
            </Button>
            <p className="text-center text-[10px] text-neutral-500">
              Your events stay in Google Calendar. QuickCal does not store your calendar events.
            </p>
          </div>
        </>
      )}

      {step === 'connecting' && (
        <div className="flex flex-col items-center justify-center py-8 gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-white/60 text-sm">Opening Google in your browser…</p>
          <p className="text-white/30 text-xs">Complete the sign-in, then return here.</p>
        </div>
      )}

      {step === 'done' && (
        <>
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
            <Check className="h-6 w-6" />
          </div>

          <h1 className="mb-2 text-2xl font-semibold tracking-tight text-white">
            Connected.
          </h1>

          <p className="mb-8 text-neutral-400 text-sm leading-relaxed">
            Use{' '}
            <kbd className="mx-1 rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-xs text-neutral-300">
              Ctrl+Shift+K
            </kbd>{' '}
            anytime to add an event.
            QuickCal stays in the system tray so the shortcut keeps working.
          </p>

          <div className="mb-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <p className="text-xs text-emerald-400 font-medium mb-2 uppercase tracking-wider">Try your first event</p>
            <p className="text-sm text-white/70">
              Type: <span className="font-mono text-white">quiz tomorrow 9am</span>
            </p>
          </div>

          <Button
            onClick={handleDone}
            className="w-full py-2.5 text-base"
            style={{ WebkitAppRegion: 'no-drag' } as any}
          >
            Done <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}
