import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Calendar, Clock, Type, AlarmClock, AlertCircle, ArrowRight, Check,
} from 'lucide-react';
import { AppState } from '../types';
import { Chip, Kbd, Button, WindowControls } from './ui';
import { parseEventText, isDraftSubmittable } from '../parser/parseEventText';
import type { ParsedEventDraft, CreateEventResult } from '../parser/parserTypes';
import type { ToastData } from '../App';

type QuickPaletteProps = {
  setScreen: (s: AppState) => void;
  showSuccess: (data: Omit<NonNullable<ToastData>, 'type'>) => void;
};

const EXAMPLES = [
  'meeting tomorrow 6pm',
  'call Friday 4pm',
  'gym today 7pm for 45m',
];

export function QuickPalette({ setScreen, showSuccess }: QuickPaletteProps) {
  const [inputValue, setInputValue] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forceAllDay, setForceAllDay] = useState(false);
  const [draft, setDraft] = useState<ParsedEventDraft | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on mount and whenever window gets focus or edit mode exits
  useEffect(() => {
    const focusInput = () => {
      if (!isEditMode) {
        inputRef.current?.focus();
      }
    };

    focusInput(); // Focus on mount / toggle edit mode

    window.addEventListener('focus', focusInput);
    return () => window.removeEventListener('focus', focusInput);
  }, [isEditMode]);

  // Re-parse on every keystroke — target < 50ms per plan
  useEffect(() => {
    if (!inputValue.trim()) {
      setDraft(null);
      setForceAllDay(false);
      return;
    }
    const parsed = parseEventText(inputValue, { forceAllDay });
    setDraft(parsed);
  }, [inputValue, forceAllDay]);

  const canSubmit = draft ? isDraftSubmittable(draft) : false;

  const handleSubmit = useCallback(async () => {
    if (!draft || !canSubmit || isSubmitting) return;
    setIsSubmitting(true);

    try {
      // If Electron IPC is available, call it; otherwise simulate (dev/browser mode)
      if (window.quickcal?.calendar) {
        const draftPayload = {
          title: draft.title!,
          isAllDay: draft.isAllDay,
          startDateTime: draft.startDateTime ?? undefined,
          endDateTime: draft.endDateTime ?? undefined,
          allDayStartDate: draft.allDayStartDate ?? undefined,
          allDayEndDate: draft.allDayEndDate ?? undefined,
          calendarId: draft.calendarId,
          timezone: draft.timezone,
        };
        const result: CreateEventResult = await window.quickcal.calendar.createEvent(draftPayload);
        if (result.success) {
          showSuccess({
            title: result.title,
            timeRange: draft.isAllDay
              ? draft.dateText ?? ''
              : `${draft.dateText}, ${draft.timeText} – ${computeEndTimeLabel(draft)}`,
            googleEventId: result.googleEventId,
            calendarId: result.calendarId,
          });
          setInputValue('');
          setDraft(null);
          setForceAllDay(false);
          setScreen('idle');
        } else {
          // Handle error — keep input, show message
          console.error('createEvent failed:', result.message);
        }
      } else {
        // Browser dev mode — simulate success
        showSuccess({
          title: draft.title ?? 'Event',
          timeRange: `${draft.dateText}, ${draft.timeText}`,
        });
        setInputValue('');
        setDraft(null);
        setScreen('idle');
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [draft, canSubmit, isSubmitting, showSuccess, setScreen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Tab' && draft && !draft.missingFields.length) {
      e.preventDefault();
      setIsEditMode(true);
    }
  };

  const handleChipClick = (text: string) => {
    setInputValue(text);
    setForceAllDay(false);
    inputRef.current?.focus();
  };

  return (
    <div className="flex z-40 w-full h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200" style={{ WebkitAppRegion: 'drag' } as any}>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 bg-white/5 px-6 py-3">
        <span className="text-[11px] uppercase tracking-widest text-white/60 font-medium">
          Add to Calendar
        </span>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 text-[10px] text-neutral-500 font-mono">
            <Kbd>CTRL</Kbd>
            <Kbd>SHIFT</Kbd>
            <Kbd>K</Kbd>
          </div>
          <WindowControls />
        </div>
      </div>

      {/* Input */}
      <div className="px-6 pt-5" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <input
          ref={inputRef}
          autoFocus
          className="mb-4 w-full bg-transparent text-2xl font-light text-white placeholder:text-white/25 focus:outline-none"
          placeholder='Try "quiz tomorrow 9am"'
          value={inputValue}
          disabled={isSubmitting}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsEditMode(false);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      {/* Body */}
      <div className="px-6 pb-5 flex-1 overflow-y-auto" style={{ WebkitAppRegion: 'no-drag' } as any}>

        {/* Empty state — examples */}
        {!draft && (
          <div className="flex flex-col gap-3 py-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Examples
            </span>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <Chip key={ex} onClick={() => handleChipClick(ex)}>{ex}</Chip>
              ))}
            </div>
          </div>
        )}

        {/* Parsed fields view */}
        {draft && !isEditMode && (
          <div className="flex flex-col gap-2">

            {/* Assumption banner */}
            {draft.assumptions.map((a) => (
              <div
                key={a}
                className="mb-1 flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-400 border border-amber-500/20"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{a}</span>
              </div>
            ))}

            {/* Field rows */}
            <ParsedRow icon={Type} label="Title" value={draft.title ?? '—'} missing={!draft.title} />
            <ParsedRow icon={Calendar} label="Date" value={draft.dateText ?? '—'} missing={!draft.dateText} />

            {/* Time row — with "Make all-day" button if missing */}
            {draft.missingFields.includes('time') && !forceAllDay ? (
              <div className="flex items-center gap-4 mt-0.5">
                <div className="w-24 text-[10px] uppercase tracking-wider text-red-400">Time</div>
                <div className="flex-1 py-1 border-b border-white/10 text-sm flex justify-between items-center text-red-400">
                  <span>Required</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/40">Add a start time, e.g. 5pm</span>
                    <button
                      onClick={() => setForceAllDay(true)}
                      className="ml-2 rounded bg-white/10 px-2 py-1 text-[10px] uppercase font-bold text-white hover:bg-white/20 transition-colors"
                    >
                      Make all-day
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <ParsedRow
                icon={Clock}
                label="Time"
                value={
                  draft.isAllDay
                    ? 'All day'
                    : draft.timeText
                    ? `${draft.timeText} – ${computeEndTimeLabel(draft)}`
                    : '—'
                }
                highlight={draft.assumptions.length > 0}
                missing={!draft.timeText && !draft.isAllDay}
              />
            )}

            <ParsedRow icon={AlarmClock} label="Duration" value={formatDuration(draft.durationMinutes)} />
            <ParsedRow icon={Calendar} label="Calendar" value="Primary" isCalendar />
          </div>
        )}

        {/* Manual edit mode */}
        {draft && isEditMode && (
          <div className="flex flex-col gap-3 rounded-xl bg-black/20 p-3 border border-white/5">
            <EditRow label="Title" defaultValue={draft.title ?? ''} />
            <div className="grid grid-cols-2 gap-3">
              <EditRow label="Date" defaultValue={draft.dateText ?? ''} />
              <EditRow label="Time" defaultValue={draft.timeText ?? ''} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <EditRow label="Duration" defaultValue={formatDuration(draft.durationMinutes)} isSelect />
              <EditRow label="Calendar" defaultValue="Primary" isSelect />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="ghost" className="px-3 py-1.5 text-xs" onClick={() => setIsEditMode(false)}>
                Cancel
              </Button>
              <Button className="px-3 py-1.5 text-xs bg-indigo-500 hover:bg-indigo-400 text-white" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'Adding…' : 'Create Event'}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Footer hints */}
      {!isEditMode && (
        <div className="flex items-center justify-between border-t border-indigo-500/20 bg-indigo-600/10 px-6 py-3" style={{ WebkitAppRegion: 'no-drag' } as any}>
          <div className="flex gap-4 text-[10px] font-medium">
            <div className={`flex items-center gap-1.5 ${canSubmit ? 'text-white/80' : 'text-white/30'}`}>
              <Kbd>ENTER</Kbd>
              {isSubmitting ? 'Adding…' : canSubmit ? 'Create' : 'Add time to create'}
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

// ── Helpers ─────────────────────────────────────────────────────────────────

function computeEndTimeLabel(draft: ParsedEventDraft): string {
  if (!draft.endDateTime) return '';
  const end = new Date(draft.endDateTime);
  const h = end.getHours();
  const m = end.getMinutes();
  const ampm = h < 12 ? 'AM' : 'PM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${displayH}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatDuration(minutes: number | null): string {
  if (!minutes) return '1 hour';
  if (minutes < 60) return `${minutes} min`;
  if (minutes % 60 === 0) return `${minutes / 60} ${minutes / 60 === 1 ? 'hour' : 'hours'}`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function ParsedRow({
  icon: Icon,
  label,
  value,
  highlight,
  missing,
  isCalendar,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  highlight?: boolean;
  missing?: boolean;
  isCalendar?: boolean;
}) {
  return (
    <div className={`flex items-center gap-4 group ${highlight ? 'bg-indigo-500/10 rounded-lg -mx-2 px-2' : ''}`}>
      <div className={`w-24 text-[10px] uppercase tracking-wider ${missing ? 'text-red-400' : 'text-white/30'}`}>
        {label}
      </div>
      <div className={`flex-1 py-1.5 border-b border-white/10 text-sm font-medium flex items-center justify-between group-hover:border-white/30 transition-colors ${missing ? 'text-red-400' : ''}`}>
        <span className={isCalendar ? 'flex items-center gap-2' : ''}>
          {isCalendar && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
          {value}
        </span>
      </div>
    </div>
  );
}

function EditRow({
  label,
  defaultValue,
  isSelect,
}: {
  label: string;
  defaultValue: string;
  isSelect?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-neutral-500 pl-1">{label}</label>
      {isSelect ? (
        <div className="flex h-9 items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus-within:border-indigo-500 cursor-pointer">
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
