import { ReactNode } from 'react';
import { AppState } from '../types';
import { Button } from './ui';

export function SettingsWindow({ setScreen }: { setScreen: (s: AppState) => void }) {
  return (
    <div className="flex z-30 h-[420px] w-[640px] flex-col overflow-hidden rounded-xl border border-white/5 bg-[#121214] shadow-2xl">
      {/* Window Header */}
      <div className="flex h-12 items-center border-b border-white/5 bg-[#121214] px-4">
     <div className="flex gap-2">
        <div onClick={() => setScreen('idle')} className="h-3 w-3 rounded-full bg-red-500/80 border border-black/20 hover:bg-red-500 cursor-pointer" />
        <div onClick={() => setScreen('idle')} className="h-3 w-3 rounded-full bg-amber-500/80 border border-black/20 hover:bg-amber-500 cursor-pointer" />
        <div className="h-3 w-3 rounded-full bg-green-500/80 border border-black/20" />
     </div>
         <div className="mx-auto text-sm font-medium text-neutral-300">QuickCal Settings</div>
         <div className="w-16" /> {/* spacer */}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-48 border-r border-white/5 bg-black/20 p-2">
           <SidebarItem active>Account</SidebarItem>
           <SidebarItem>Calendar</SidebarItem>
           <SidebarItem>Shortcut</SidebarItem>
           <SidebarItem>Behavior</SidebarItem>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
           
           <div className="mb-8">
             <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-neutral-500">Account</h2>
             <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                   <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 font-medium">
                     U
                   </div>
                   <div>
                     <div className="text-sm font-medium text-white">Google Calendar Connected</div>
                     <div className="text-xs text-neutral-400">user@example.com</div>
                   </div>
                </div>
                <Button variant="secondary" className="px-3 py-1.5 text-xs">Sign out</Button>
             </div>
           </div>
           
           <div className="mb-8">
             <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-neutral-500">Calendar</h2>
             <div className="space-y-4">
               <SettingsRow label="Default calendar" value="Primary" />
               <SettingsRow label="Default duration" value="1 hour" />
               <SettingsRow label="Timezone" value="Asia/Karachi" />
             </div>
           </div>

           <div>
             <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-neutral-500">Behavior</h2>
             <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <div className="text-sm text-neutral-300">Start on login</div>
                   <Toggle on />
                </div>
                <div className="flex items-center justify-between">
                   <div className="text-sm text-neutral-300">Minimize to tray on close</div>
                   <Toggle on />
                </div>
                <div className="flex items-center justify-between">
                   <div className="text-sm text-neutral-300">Success sound</div>
                   <Toggle on={false} />
                </div>
             </div>
           </div>
           
        </div>
      </div>
    </div>
  );
}

function SidebarItem({ active, children }: { active?: boolean, children: ReactNode }) {
  return (
    <div className={`mb-1 cursor-pointer rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-indigo-500 text-white' : 'text-neutral-400 hover:bg-white/5 hover:text-white'}`}>
      {children}
    </div>
  );
}

function SettingsRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0">
       <span className="text-sm text-neutral-300">{label}</span>
       <select className="h-8 rounded-lg border border-white/10 bg-black/40 px-2 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-right appearance-none w-32">
         <option>{value}</option>
       </select>
    </div>
  );
}

function Toggle({ on }: { on?: boolean }) {
  return (
    <div className={`flex w-9 h-5 cursor-pointer items-center justify-between rounded-full p-0.5 transition-colors ${on ? 'bg-indigo-500' : 'bg-neutral-700'}`}>
      <div className={`h-4 w-4 rounded-full bg-white transition-transform ${on ? 'translate-x-4' : 'translate-x-0'}`} />
    </div>
  );
}
