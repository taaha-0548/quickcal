import { Calendar, Check } from 'lucide-react';
import { Button } from './ui';
import { AppState } from '../types';

export function Dialogs({ state, setScreen }: { state: AppState, setScreen: (s: AppState) => void }) {
  if (state === 'conflict') {
    return (
      <div className="flex z-30 w-[360px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121214] p-6 shadow-2xl">
        <h2 className="mb-2 text-lg font-semibold text-white">Shortcut already in use</h2>
        <p className="mb-4 text-sm text-neutral-400">Choose another shortcut to open QuickCal from anywhere.</p>
        
        <div className="mb-4 flex h-10 w-full items-center justify-center rounded-lg border border-red-500/50 bg-red-500/10 text-sm font-medium text-red-400 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500">
          Alt + Space
        </div>
        
        <div className="flex justify-end gap-2">
          <Button variant="ghost" className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white" onClick={() => setScreen('idle')}>Cancel</Button>
          <Button variant="primary" className="px-3 py-1.5 text-xs" onClick={() => setScreen('idle')}>Save Shortcut</Button>
        </div>
      </div>
    );
  }

  if (state === 'tray') {
    return (
      <div className="flex z-30 w-[340px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121214] p-6 shadow-2xl">
        <h2 className="mb-2 text-lg font-semibold text-white">QuickCal is still running</h2>
        <p className="mb-6 text-sm text-neutral-400">We'll keep QuickCal in the tray so <span className="font-mono text-xs text-neutral-300">Ctrl+Shift+K</span> works anytime.</p>
        
        <div className="flex justify-end gap-2">
          <Button variant="ghost" className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white hover:bg-red-500/10 hover:text-red-400" onClick={() => setScreen('idle')}>Quit instead</Button>
          <Button variant="primary" className="px-3 py-1.5 text-xs" onClick={() => setScreen('idle')}>Got it</Button>
        </div>
      </div>
    );
  }

  return null;
}

export function SuccessToast({ setScreen, message, subtext }: { setScreen: (s: AppState) => void, message?: string, subtext?: string }) {
  // Simulates the desktop background, with just the toast floating above
  return (
    <div className="absolute top-8 right-8 z-30 flex pointer-events-auto animate-in slide-in-from-right-8 fade-in duration-300">
       <div className="bg-zinc-900 border border-emerald-500/30 rounded-xl px-4 py-3 shadow-xl flex items-center gap-4 w-[320px]">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500">
            <Check className="h-5 w-5" />
          </div>
          <div className="flex-1">
             <div className="text-xs font-bold text-white">{message || "Created"}</div>
             <div className="text-[11px] text-white/60">{subtext || "Cricket · Tomorrow, 5:00 PM – 6:00 PM"}</div>
          </div>
          {message !== "Connected" && (
            <button 
              className="text-[10px] uppercase font-bold text-indigo-400 hover:text-indigo-300 transition-colors" 
              onClick={() => setScreen('palette')}
            >
              Undo
            </button>
          )}
       </div>
    </div>
  );
}
