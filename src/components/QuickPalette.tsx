import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Check, Clock, Edit2, AlertCircle, Play, Type, ArrowRight, CornerDownLeft } from 'lucide-react';
import { AppState } from '../types';
import { Chip, Kbd, Button } from './ui';

export function QuickPalette({ setScreen, showSuccess }: { setScreen: (s: AppState) => void, showSuccess: () => void }) {
  const [inputValue, setInputValue] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEdit) {
      inputRef.current?.focus();
    }
  }, [isEdit]);

  // Simulate parsing logic
  const normalized = inputValue.toLowerCase().trim();
  const hasResult = normalized.length > 0;
  
  const isAmbiguous = normalized.includes('meeting') || normalized.includes('call');
  const isMissing = normalized.includes('quiz') && !normalized.includes('am') && !normalized.includes('pm') && !normalized.match(/\d/);

  // Form handling
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (hasResult && !isMissing) {
        showSuccess();
      }
    }
    if (e.key === 'Tab') {
      if (hasResult && !isMissing) {
        e.preventDefault();
        setIsEdit(true);
      }
    }
  };

  const handleChipClick = (text: string) => {
    setInputValue(text);
    inputRef.current?.focus();
  };

  return (
    <div className="flex z-40 w-[520px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/10 shadow-[0_32px_64px_rgba(0,0,0,0.5)] backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-200">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 bg-white/5 px-6 py-3">
        <span className="text-[11px] uppercase tracking-widest text-white/60 font-medium">Add to Calendar</span>
        <div className="flex gap-1 text-xs text-neutral-500 font-mono tracking-wider">
           <Kbd>CTRL</Kbd>
           <Kbd>SHIFT</Kbd>
           <Kbd>K</Kbd>
        </div>
      </div>

      {/* Input Area */}
      <div className="px-6 pt-6">
        <input 
          ref={inputRef}
          autoFocus
          className="mb-4 w-full bg-transparent text-2xl font-light text-white placeholder:text-white/30 focus:outline-none"
          placeholder='Try "quiz tomorrow 9am"'
          value={inputValue}
          onChange={(e) => {
             setInputValue(e.target.value);
             setIsEdit(false);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      {/* States */}
      <div className="px-6 pb-6">
        {!hasResult && (
          <div className="flex flex-col gap-3 py-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Examples</span>
            <div className="flex flex-wrap gap-2">
              <span onClick={() => handleChipClick('meeting tomorrow 6pm')}><Chip>meeting tomorrow 6pm</Chip></span>
              <span onClick={() => handleChipClick('call Friday 4pm')}><Chip>call Friday 4pm</Chip></span>
              <span onClick={() => handleChipClick('gym today 7pm for 45m')}><Chip>gym today 7pm for 45m</Chip></span>
            </div>
          </div>
        )}

        {hasResult && !isEdit && (
          <div className="flex flex-col gap-3">
            {isAmbiguous && (
               <div className="mb-2 flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-400 border border-amber-500/20">
                 <AlertCircle className="h-4 w-4" />
                 <span>Assuming 6:00 PM</span>
               </div>
            )}
            
            <ParsedRow icon={Type} label="Title" value={inputValue || "Event"} />
            <ParsedRow icon={Calendar} label="Date" value="Tomorrow, June 7" extra={isMissing ? undefined : <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 rounded-full self-center border border-amber-500/20 tracking-tight">Detected Automatically</span>} />
            
            {isMissing ? (
               <div className="flex items-center gap-4 group mt-1">
                 <div className="w-24 text-[10px] uppercase tracking-wider text-red-400">Time</div>
                 <div className="flex-1 py-1 border-b border-white/10 text-sm flex justify-between items-center text-red-400">
                    Required
                    <div className="flex items-center gap-2">
                       <span className="text-xs text-white/50">Add a start time, e.g. 9am</span>
                       <button 
                         onClick={() => { setInputValue(inputValue + ' all-day'); inputRef.current?.focus(); }}
                         className="ml-2 rounded bg-white/10 px-2 py-1 text-[10px] uppercase font-bold text-white hover:bg-white/20 transition-colors"
                       >
                         Make all-day
                       </button>
                    </div>
                 </div>
               </div>
            ) : (
               <ParsedRow icon={Clock} label="Time" value={isAmbiguous ? "6:00 PM" : "5:00 PM \u2014 6:00 PM"} highlight={isAmbiguous} />
            )}
            
            {!isMissing && <ParsedRow icon={Calendar} label="Calendar" value="Primary" isCalendar />}
          </div>
        )}

        {isEdit && (
           <div className="flex flex-col gap-3 rounded-xl bg-black/20 p-3 border border-white/5">
             <EditRow label="Title" defaultValue={inputValue || "Event"} />
             <div className="grid grid-cols-2 gap-3">
               <EditRow label="Date" defaultValue="Tomorrow, June 7" />
               <EditRow label="Time" defaultValue={isAmbiguous ? "6:00 PM" : "5:00 PM"} />
             </div>
             <div className="grid grid-cols-2 gap-3">
               <EditRow label="Duration" defaultValue="1 hour" isSelect />
               <EditRow label="Calendar" defaultValue="Primary" isSelect />
             </div>
             <div className="mt-4 flex justify-end gap-2 text-right">
                <Button variant="ghost" className="px-3 py-1.5 text-xs text-white/60 hover:text-white" onClick={() => setIsEdit(false)}>Cancel</Button>
                <Button onClick={showSuccess} className="px-3 py-1.5 text-xs bg-indigo-500 hover:bg-indigo-400 text-white shadow-indigo-500/20">Create Event</Button>
             </div>
           </div>
        )}
      </div>

      {/* Footer Hints */}
      {!isEdit && (
        <div className="flex items-center justify-between border-t border-indigo-500/20 bg-indigo-600/10 px-6 py-3">
          <div className="flex gap-4 text-[10px] font-medium">
            <div className="flex items-center gap-1.5 text-white/80">
               <Kbd>ENTER</Kbd> {hasResult ? 'Create' : 'Add'}
            </div>
            <div className="flex items-center gap-1.5 text-white/40">
               <Kbd>TAB</Kbd> Edit
            </div>
            <div className="flex items-center gap-1.5 text-white/40">
               <Kbd>ESC</Kbd> Cancel
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ParsedRow({ icon: Icon, label, value, highlight, extra, isCalendar }: { icon: any, label: string, value: string, highlight?: boolean, extra?: any, isCalendar?: boolean }) {
  return (
    <div className={`flex items-center gap-4 group ${highlight ? 'bg-indigo-500/10 rounded-lg -mx-2 px-2' : ''}`}>
      <div className="w-24 text-[10px] uppercase tracking-wider text-white/30">
        {label}
      </div>
      <div className="flex-1 py-1 border-b border-white/10 text-sm font-medium flex justify-between items-center group-hover:border-white/30 transition-colors">
        <span className={isCalendar ? 'flex items-center gap-2' : ''}>
           {isCalendar && <div className="w-2 h-2 rounded-full bg-indigo-500"></div>}
           {value}
        </span>
        {extra}
      </div>
    </div>
  );
}

function EditRow({ label, defaultValue, isSelect }: { label: string, defaultValue: string, isSelect?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-neutral-500 pl-1">{label}</label>
      {isSelect ? (
         <div className="flex h-9 items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 cursor-pointer">
            {defaultValue}
            <ArrowRight className="h-3.5 w-3.5 text-neutral-500 rotate-90" />
         </div>
      ) : (
         <input 
           type="text" 
           defaultValue={defaultValue} 
           className="h-9 w-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white placeholder:text-neutral-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" 
         />
      )}
    </div>
  );
}
