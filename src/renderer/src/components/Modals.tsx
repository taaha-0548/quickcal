import { Check, Undo2 } from 'lucide-react';
import { Button } from './ui';
import { AppState } from '../types';
import type { ToastData } from '../App';

export function Dialogs({
  state,
  setScreen,
}: {
  state: AppState;
  setScreen: (s: AppState) => void;
}) {
  if (state === 'conflict') {
    return (
      <div className="flex z-30 w-[380px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121214] p-6">
        <h2 className="mb-2 text-lg font-semibold text-white">Shortcut already in use</h2>
        <p className="mb-4 text-sm text-neutral-400">
          Ctrl + Shift + K could not be registered. Choose another shortcut to open QuickCal from anywhere.
        </p>

        <div className="mb-5 flex h-10 w-full items-center justify-center rounded-lg border border-white/20 bg-white/5 text-sm font-medium text-white font-mono focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
          Press a shortcut…
        </div>

        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white"
            onClick={() => setScreen('idle')}
          >
            Continue without shortcut
          </Button>
          <Button variant="primary" className="px-3 py-1.5 text-xs" onClick={() => setScreen('idle')}>
            Save Shortcut
          </Button>
        </div>
      </div>
    );
  }

  if (state === 'tray') {
    return (
      <div className="flex z-30 w-[360px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121214] p-6">
        <h2 className="mb-2 text-lg font-semibold text-white">QuickCal is still running</h2>
        <p className="mb-6 text-sm text-neutral-400">
          We'll keep QuickCal in the tray so{' '}
          <span className="font-mono text-xs text-neutral-300">Ctrl+Shift+K</span>{' '}
          works anytime. Use the tray menu → Quit to exit completely.
        </p>

        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            className="px-3 py-1.5 text-xs text-neutral-400 hover:bg-red-500/10 hover:text-red-400"
            onClick={() => setScreen('idle')}
          >
            Quit instead
          </Button>
          <Button variant="primary" className="px-3 py-1.5 text-xs" onClick={() => setScreen('idle')}>
            Got it
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

export function SuccessToast({
  toast,
  setScreen,
  onDismiss,
}: {
  toast: NonNullable<ToastData>;
  setScreen: (s: AppState) => void;
  onDismiss: () => void;
}) {
  const isConnected = toast.type === 'connected';

  const handleUndo = async () => {
    if (!toast.googleEventId || !toast.calendarId) return;
    try {
      if (window.quickcal?.calendar) {
        await window.quickcal.calendar.deleteEvent(toast.calendarId, toast.googleEventId);
      }
    } finally {
      onDismiss();
    }
  };

  return (
    <div className="absolute top-8 right-8 z-50 flex pointer-events-auto animate-in slide-in-from-right-8 fade-in duration-300">
      <div className="bg-zinc-900 border border-emerald-500/30 rounded-xl px-4 py-3 flex items-center gap-4 w-[340px]">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500 shrink-0">
          <Check className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-bold text-white">
            {isConnected ? 'Connected' : `Created: ${toast.title ?? 'Event'}`}
          </div>
          <div className="text-[11px] text-white/60 truncate">
            {isConnected
              ? 'Google Calendar linked. Use Ctrl+Shift+K to add events.'
              : toast.timeRange ?? ''}
          </div>
        </div>
        {!isConnected && (
          <button
            className="flex items-center gap-1 text-[10px] uppercase font-bold text-indigo-400 hover:text-indigo-300 transition-colors shrink-0"
            onClick={handleUndo}
          >
            <Undo2 className="h-3 w-3" />
            Undo
          </button>
        )}
      </div>
    </div>
  );
}
