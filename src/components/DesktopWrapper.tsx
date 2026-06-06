import { ReactNode } from 'react';
import { AppState } from '../types';
import { Button } from './ui';

export function DesktopWrapper({ children, currentState, setScreen }: { children: ReactNode, currentState: AppState, setScreen: (s: AppState) => void }) {
  // Simulate a nice desktop wallpaper with some abstract gradients
  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#050505] text-[#E0E0E0] font-sans selection:bg-indigo-500/30">
      {/* Abstract Background */}
      <div className="absolute -left-[10%] -top-[20%] h-[60%] w-[60%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[10%] -right-[10%] h-[40%] w-[40%] rounded-full bg-slate-800/30 blur-[100px] pointer-events-none" />
      
      {/* Branding & Meta */}
      <div className="absolute top-8 left-8 right-8 flex justify-between items-start z-10 pointer-events-none">
        <div className="flex flex-col">
          <div className="text-[10px] tracking-[0.3em] uppercase text-indigo-400 font-semibold mb-1">System Protocol</div>
          <h1 className="text-3xl font-light tracking-tighter">Quick<span className="font-bold">Cal</span></h1>
        </div>
        <div className="text-right">
          <div className="text-[10px] tracking-[0.3em] uppercase text-white/30 font-semibold mb-1">Version</div>
          <div className="text-xs font-mono text-white/50">v2.4.0-stable</div>
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="relative z-10 flex h-full w-full items-center justify-center p-4">
        {children}
      </div>

      {/* Tray Hint / Settings Access */}
      {currentState === 'idle' && (
        <div className="absolute top-1/2 right-12 -translate-y-1/2 flex flex-col items-center gap-2 z-50">
           <button 
             onClick={() => setScreen('settings')} 
             className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-colors hover:bg-white/10 group cursor-pointer"
             title="Open Settings"
           >
             <svg className="h-5 w-5 text-white/40 transition-colors group-hover:text-white/80" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"></path>
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"></path>
             </svg>
           </button>
           <div className="mt-2 whitespace-nowrap text-[10px] uppercase tracking-[0.4em] text-white/20" style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)' }}>
              Utility Focused UI
           </div>
           <div className="mt-4 whitespace-nowrap text-[10px] font-mono text-indigo-400/50" style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)' }}>
              CTRL+SHIFT+K
           </div>
        </div>
      )}
    </div>
  );
}
