import clsx from 'clsx';
import { Moon, Settings, Sun, Upload } from 'lucide-react';
import { BrandMark } from './Logo';

export type AppView = 'landing' | 'dashboard' | 'editor';

interface TopNavProps {
  currentView: AppView;
  documentCount: number;
  isDark: boolean;
  onNavigate: (view: AppView) => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
  onImportClick: () => void;
}

export function TopNav({
  currentView,
  documentCount,
  isDark,
  onNavigate,
  onOpenSettings,
  onToggleTheme,
  onImportClick,
}: TopNavProps) {
  return (
    <header className="no-print ui-surface ui-border sticky top-0 z-30 border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="transition-opacity hover:opacity-80"
        >
          <BrandMark size="sm" />
        </button>

        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={clsx(
              'inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors',
              currentView === 'dashboard'
                ? 'bg-blue-50 text-[#1A64FF]'
                : 'ui-text-muted hover:bg-slate-100/70',
            )}
          >
            <span>Documents</span>
            {documentCount > 0 && (
              <span className="tabular-nums ui-text-soft">({documentCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={onImportClick}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium ui-text-muted transition-colors hover:bg-slate-100/70"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Import</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="flex h-8 w-8 items-center justify-center rounded-md ui-text-muted transition-colors hover:bg-slate-100/70"
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-md ui-text-muted transition-colors hover:bg-slate-100/70"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
