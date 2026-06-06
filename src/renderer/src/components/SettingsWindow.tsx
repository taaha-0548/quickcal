import { useState } from 'react';
import { ReactNode } from 'react';
import { AppState } from '../types';
import { Button } from './ui';

type SettingsSection = 'account' | 'calendar' | 'shortcut' | 'behavior' | 'privacy';

export function SettingsWindow({ setScreen }: { setScreen: (s: AppState) => void }) {
  const [activeSection, setActiveSection] = useState<SettingsSection>('account');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [startOnLogin, setStartOnLogin] = useState(false);
  const [minimizeToTray, setMinimizeToTray] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [shortcutPaused, setShortcutPaused] = useState(false);

  return (
    <div className="flex z-30 h-[460px] w-[660px] flex-col overflow-hidden rounded-xl border border-white/5 bg-[#121214]">

      {/* Title bar */}
      <div className="flex h-12 items-center border-b border-white/5 bg-[#121214] px-4">
        <div className="flex gap-2">
          <div
            onClick={() => setScreen('idle')}
            className="h-3 w-3 rounded-full bg-red-500/80 border border-black/20 hover:bg-red-500 cursor-pointer"
          />
          <div className="h-3 w-3 rounded-full bg-amber-500/80 border border-black/20 cursor-default" />
          <div className="h-3 w-3 rounded-full bg-green-500/80 border border-black/20 cursor-default" />
        </div>
        <div className="mx-auto text-sm font-medium text-neutral-300">QuickCal Settings</div>
        <div className="w-14" />
      </div>

      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <div className="w-48 border-r border-white/5 bg-black/20 p-2 flex flex-col gap-1">
          {(
            [
              ['account', 'Account'],
              ['calendar', 'Calendar'],
              ['shortcut', 'Shortcut'],
              ['behavior', 'Behavior'],
              ['privacy', 'Privacy'],
            ] as [SettingsSection, string][]
          ).map(([key, label]) => (
            <SidebarItem
              key={key}
              active={activeSection === key}
              onClick={() => setActiveSection(key)}
            >
              {label}
            </SidebarItem>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">

          {activeSection === 'account' && (
            <div>
              <SectionTitle>Account</SectionTitle>
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 font-medium">
                    U
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">Google Calendar Connected</div>
                    <div className="text-xs text-neutral-400">user@example.com</div>
                  </div>
                </div>
                <Button variant="secondary" className="px-3 py-1.5 text-xs">
                  Sign out
                </Button>
              </div>
              <Button variant="secondary" className="text-xs px-3 py-1.5">
                Reconnect Google Calendar
              </Button>
            </div>
          )}

          {activeSection === 'calendar' && (
            <div>
              <SectionTitle>Calendar</SectionTitle>
              <div className="space-y-4">
                <SettingsRow label="Default calendar" value="Primary" />
                <SettingsRow label="Default duration" value="1 hour" />
                <SettingsRow label="Timezone" value="Auto-detected" />
              </div>
            </div>
          )}

          {activeSection === 'shortcut' && (
            <div>
              <SectionTitle>Shortcut</SectionTitle>
              <div className="space-y-4">
                <div className="rounded-lg border border-white/5 bg-white/5 p-4">
                  <div className="text-xs text-neutral-500 uppercase tracking-wider mb-2">Current shortcut</div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1.5">
                      {['Ctrl', 'Shift', 'K'].map((k) => (
                        <kbd
                          key={k}
                          className="px-2.5 py-1.5 rounded-md bg-black/60 border border-white/20 text-sm font-mono text-white"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                    <Button variant="secondary" className="text-xs px-3 py-1.5">
                      Change
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <div className="text-sm text-neutral-300">Pause shortcut</div>
                    <div className="text-xs text-neutral-500 mt-0.5">Temporarily disable global shortcut</div>
                  </div>
                  <Toggle on={shortcutPaused} onChange={setShortcutPaused} />
                </div>
              </div>
            </div>
          )}

          {activeSection === 'behavior' && (
            <div>
              <SectionTitle>Behavior</SectionTitle>
              <div className="space-y-5">
                <ToggleRow
                  label="Start on login"
                  description="Launch QuickCal when you log in"
                  on={startOnLogin}
                  onChange={setStartOnLogin}
                />
                <ToggleRow
                  label="Minimize to tray on close"
                  description="Keep shortcut active when window is closed"
                  on={minimizeToTray}
                  onChange={setMinimizeToTray}
                />
                <ToggleRow
                  label="Success sound"
                  description="Play a soft sound when an event is created"
                  on={soundEnabled}
                  onChange={setSoundEnabled}
                />
                <ToggleRow
                  label="Reduce motion"
                  description="Disable animations for accessibility"
                  on={reduceMotion}
                  onChange={setReduceMotion}
                />
              </div>
            </div>
          )}

          {activeSection === 'privacy' && (
            <div>
              <SectionTitle>Privacy</SectionTitle>
              <div className="space-y-3">
                <p className="text-sm text-neutral-400 leading-relaxed mb-6">
                  QuickCal stores only your OAuth tokens locally and your settings preferences.
                  No calendar event data is stored outside Google Calendar.
                </p>
                <Button variant="secondary" className="text-xs px-3 py-1.5 w-full justify-start">
                  Clear local settings
                </Button>
                <Button variant="secondary" className="text-xs px-3 py-1.5 w-full justify-start text-red-400 border-red-500/20 hover:bg-red-500/10">
                  Disconnect Google account
                </Button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function SidebarItem({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active ? 'bg-indigo-500 text-white' : 'text-neutral-400 hover:bg-white/5 hover:text-white'
      }`}
    >
      {children}
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-neutral-500">
      {children}
    </h2>
  );
}

function SettingsRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0">
      <span className="text-sm text-neutral-300">{label}</span>
      <select className="h-8 rounded-lg border border-white/10 bg-black/40 px-2 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-right appearance-none w-36">
        <option>{value}</option>
      </select>
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`flex w-9 h-5 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
        on ? 'bg-indigo-500' : 'bg-neutral-700'
      }`}
    >
      <div
        className={`h-4 w-4 rounded-full bg-white transition-transform ${
          on ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

function ToggleRow({
  label,
  description,
  on,
  onChange,
}: {
  label: string;
  description: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-sm text-neutral-300">{label}</div>
        <div className="text-xs text-neutral-500 mt-0.5">{description}</div>
      </div>
      <Toggle on={on} onChange={onChange} />
    </div>
  );
}
