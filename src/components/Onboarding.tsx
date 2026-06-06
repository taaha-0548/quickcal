import { Calendar as CalendarIcon, Check } from 'lucide-react';
import { Button } from './ui';
import { AppState } from '../types';

export function Onboarding({ setScreen }: { setScreen: (s: AppState) => void }) {
  return (
    <div className="flex z-30 w-[480px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/10 p-8 shadow-[0_32px_64px_rgba(0,0,0,0.5)] backdrop-blur-3xl">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 shadow-inner">
        <CalendarIcon className="h-6 w-6" />
      </div>
      
      <h1 className="mb-2 text-2xl font-semibold tracking-tight text-white">
        Add events without opening Calendar.
      </h1>
      
      <p className="mb-8 text-neutral-400">
        Connect Google Calendar once, then use <kbd className="mx-1 rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-xs text-neutral-300">Ctrl+Shift+K</kbd> anytime.
      </p>
      
      {/* Mini preview illustration */}
      <div className="mb-8 overflow-hidden rounded-xl border border-white/5 bg-black/40 p-4 pt-5 ring-1 ring-white/5 select-none pointer-events-none">
         <div className="flex items-center gap-3 border-b border-white/5 pb-3">
             <div className="h-4 w-4 rounded-full border border-indigo-500/50" />
             <div className="h-4 w-48 rounded bg-white/10" />
         </div>
         <div className="mt-4 space-y-2">
            <div className="flex items-center gap-4">
              <div className="h-3 w-12 rounded bg-white/5" />
              <div className="h-3 w-32 rounded bg-white/20" />
            </div>
            <div className="flex items-center gap-4">
              <div className="h-3 w-12 rounded bg-white/5" />
              <div className="h-3 w-24 rounded bg-white/10" />
            </div>
         </div>
      </div>

      <div className="flex flex-col gap-4">
        <Button 
          onClick={() => setScreen('idle')} 
          className="w-full py-2.5 text-base shadow-indigo-500/25 transition-transform active:scale-[0.98]"
        >
          Connect Google Calendar
        </Button>
        <p className="text-center text-xs text-neutral-500">
          Your events stay in Google Calendar. QuickCal does not store your calendar events.
        </p>
      </div>
    </div>
  );
}
