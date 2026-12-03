import clsx from 'clsx';
import {
  Info,
  Keyboard,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PageFormat } from '../types/document';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface AppSettings {
  theme: ThemePreference;
  defaultPageFormat: PageFormat;
}

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSaveSettings: (next: AppSettings) => Promise<void>;
}

type SettingsTab = 'general' | 'shortcuts' | 'about';

export function SettingsModal({
  open,
  settings,
  onClose,
  onSaveSettings,
}: SettingsModalProps) {
  const [tab, setTab] = useState<SettingsTab>('general');
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(settings);
    }
  }, [open, settings]);

  if (!open) return null;

  const handleSave = async () => {
    setSaving(true);
    await onSaveSettings(draft);
    setSaving(false);
    onClose();
  };

  const navItems: { id: SettingsTab; label: string; icon: typeof SlidersHorizontal }[] = [
    { id: 'general', label: 'General', icon: SlidersHorizontal },
    { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: Keyboard },
    { id: 'about', label: 'About', icon: Info },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="ProfileOfficer Settings"
    >
      <div className="ui-surface flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl sm:h-[440px] sm:flex-row">
        <aside className="ui-border flex w-full flex-col justify-between border-b p-4 sm:w-56 sm:border-b-0 sm:border-r">
          <div>
            <div className="flex items-center justify-between pb-3 sm:pb-4">
              <span className="text-sm font-semibold">Settings</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="rounded-md p-1 ui-text-soft hover:bg-slate-100/70 sm:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex gap-1 overflow-x-auto sm:flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={clsx(
                      'flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors',
                      active
                        ? 'bg-blue-50 text-[#1A64FF]'
                        : 'ui-text-muted hover:bg-slate-100/60',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex flex-1 flex-col justify-between p-6 overflow-y-auto">
          <div>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  {tab === 'general' && 'General Settings'}
                  {tab === 'shortcuts' && 'Keyboard Shortcuts'}
                  {tab === 'about' && 'About ProfileOfficer'}
                </h2>
                <p className="mt-0.5 text-xs ui-text-soft">
                  {tab === 'general' && 'Choose your preferences.'}
                  {tab === 'shortcuts' && 'Quick workflow actions inside the workspace.'}
                  {tab === 'about' && '100% free, zero-account Resume & CV builder.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="hidden rounded-lg p-1.5 ui-text-soft hover:bg-slate-100/70 sm:block"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {tab === 'general' && (
              <div className="mt-6 space-y-5">
                <div>
                  <label className="block text-xs font-semibold">Theme</label>
                  <div className="mt-2 grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'light', label: 'Light', icon: Sun },
                        { id: 'dark', label: 'Dark', icon: Moon },
                        { id: 'system', label: 'System', icon: Monitor },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = draft.theme === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDraft({ ...draft, theme: opt.id })}
                          className={clsx(
                            'flex h-10 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition-all',
                            active
                              ? 'border-[#1A64FF] bg-blue-50/70 text-[#1A64FF] ring-1 ring-[#1A64FF]'
                              : 'ui-border ui-text-muted hover:border-slate-300',
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold">Default Paper Size</label>
                  <div className="mt-2 grid grid-cols-2 gap-2.5 sm:max-w-xs">
                    {(['a4', 'letter'] as const).map((fmt) => {
                      const active = draft.defaultPageFormat === fmt;
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setDraft({ ...draft, defaultPageFormat: fmt })}
                          className={clsx(
                            'flex h-10 items-center justify-center rounded-lg border text-xs font-medium transition-all',
                            active
                              ? 'border-[#1A64FF] bg-blue-50/70 text-[#1A64FF] ring-1 ring-[#1A64FF]'
                              : 'ui-border ui-text-muted hover:border-slate-300',
                          )}
                        >
                          {fmt === 'a4' ? 'A4' : 'US Letter'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'shortcuts' && (
              <div className="mt-5 space-y-2.5 text-xs">
                {[
                  ['Print / Save PDF', 'Ctrl / Cmd + P'],
                  ['Commit Document Title', 'Enter'],
                  ['Cancel Inline Rename', 'Escape'],
                ].map(([action, key]) => (
                  <div
                    key={action}
                    className="ui-border flex items-center justify-between rounded-lg border px-3.5 py-2.5"
                  >
                    <span className="ui-text-muted">{action}</span>
                    <kbd className="ui-subtle rounded px-2 py-0.5 font-mono text-[11px]">
                      {key}
                    </kbd>
                  </div>
                ))}
              </div>
            )}

            {tab === 'about' && (
              <div className="mt-5 space-y-3 text-xs leading-relaxed ui-text-muted">
                <p>
                  ProfileOfficer is built local-first with React, TypeScript, Dexie.js
                  (IndexedDB), Zod schema validation, and vector print styling.
                </p>
                <p>
                  Every resume and CV is stored exclusively on your device with no accounts,
                  tracking, or export watermarks.
                </p>
              </div>
            )}
          </div>

          {tab === 'general' && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="h-9 rounded-lg bg-[#1A64FF] px-4 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#1252DB]"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
