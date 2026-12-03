import clsx from 'clsx';
import { ArrowRight, FileText, GraduationCap } from 'lucide-react';
import { useState } from 'react';
import type { DocumentMode, ProfileDocument } from '../types/document';

interface LandingPageProps {
  recentDocument: ProfileDocument | null;
  onCreateDocument: (mode: DocumentMode, options: { title: string; blank: boolean }) => void;
  onContinueDraft: (id: string) => void;
}

export function LandingPage({
  recentDocument,
  onCreateDocument,
  onContinueDraft,
}: LandingPageProps) {
  const [forkOpen, setForkOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState<DocumentMode | null>(null);
  const [title, setTitle] = useState('');
  const [startBlank, setStartBlank] = useState(false);

  const handleSelectMode = (mode: DocumentMode) => {
    setSelectedMode(mode);
    setTitle(mode === 'resume' ? 'Untitled Resume' : 'Untitled CV');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMode) return;
    onCreateDocument(selectedMode, {
      title: title.trim(),
      blank: startBlank,
    });
  };

  return (
    <main className="ui-surface flex min-h-[calc(100vh-3.5rem)] items-center">
      <div className="animate-page-enter mx-auto w-full max-w-4xl px-4 py-14 sm:px-6">
        <h1 className="sr-only">ProfileOfficer</h1>
        <p className="sr-only">Build your professional identity.</p>

        <div className="inline-block rounded-2xl bg-white p-1.5 sm:p-2">
          <img
            src="/banner.png"
            alt="ProfileOfficer - Build your professional identity."
            className="h-auto w-full max-w-[440px] select-none object-contain"
          />
        </div>

        <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-0">
          <button
            type="button"
            onClick={() => {
              setForkOpen((prev) => !prev);
              if (forkOpen) setSelectedMode(null);
            }}
            aria-expanded={forkOpen}
            className="btn-primary inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-5 text-sm font-medium"
          >
            <span>Make</span>
            <ArrowRight
              className={clsx(
                'h-4 w-4 transition-transform duration-200',
                forkOpen && 'translate-x-0.5',
              )}
            />
          </button>

          <div
            className={clsx(
              'flex items-center transition-all duration-300 ease-out',
              forkOpen
                ? 'w-full sm:w-auto max-w-md opacity-100'
                : 'pointer-events-none max-w-0 overflow-hidden opacity-0',
            )}
          >
            <svg
              viewBox="0 0 64 104"
              className="hidden h-[104px] w-16 shrink-0 sm:block"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 0 52 H 26 V 24 H 60"
                stroke="#1A64FF"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={clsx('fork-line', forkOpen && 'fork-line-open')}
              />
              <path
                d="M 26 52 V 80 H 60"
                stroke="#1A64FF"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={clsx('fork-line', forkOpen && 'fork-line-open')}
              />
              <path
                d="M 55 19 L 61 24 L 55 29"
                stroke="#1A64FF"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={clsx(
                  'transition-opacity duration-200 delay-150',
                  forkOpen ? 'opacity-100' : 'opacity-0',
                )}
              />
              <path
                d="M 55 75 L 61 80 L 55 85"
                stroke="#1A64FF"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={clsx(
                  'transition-opacity duration-200 delay-200',
                  forkOpen ? 'opacity-100' : 'opacity-0',
                )}
              />
            </svg>

            <div className="flex w-full flex-col gap-2.5 sm:w-80">
              <button
                type="button"
                onClick={() => handleSelectMode('resume')}
                className={clsx(
                  'fork-branch-top flex h-11 items-center justify-between rounded-xl border px-3.5 text-left text-sm',
                  forkOpen ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0',
                  selectedMode === 'resume'
                    ? 'border-[#1A64FF] bg-blue-50/70 text-[#1A64FF] shadow-xs'
                    : 'ui-border ui-surface hover:border-slate-300',
                )}
              >
                <span className="flex items-center gap-2 font-medium">
                  <FileText className="h-4 w-4 text-[#1A64FF]" />
                  <span>Resume</span>
                </span>
                <span className="text-xs ui-text-soft">1-page format</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode('cv')}
                className={clsx(
                  'fork-branch-bottom flex h-11 items-center justify-between rounded-xl border px-3.5 text-left text-sm',
                  forkOpen ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0',
                  selectedMode === 'cv'
                    ? 'border-[#1A64FF] bg-blue-50/70 text-[#1A64FF] shadow-xs'
                    : 'ui-border ui-surface hover:border-slate-300',
                )}
              >
                <span className="flex items-center gap-2 font-medium">
                  <GraduationCap className="h-4 w-4 text-[#1A64FF]" />
                  <span>CV</span>
                </span>
                <span className="text-xs ui-text-soft">Multi-page format</span>
              </button>
            </div>
          </div>

          {recentDocument && !forkOpen && (
            <button
              type="button"
              onClick={() => onContinueDraft(recentDocument.id)}
              className="btn-secondary inline-flex h-11 items-center rounded-xl px-4 text-sm font-medium sm:ml-3"
            >
              Continue: {recentDocument.title}
            </button>
          )}
        </div>

        {recentDocument && forkOpen && (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => onContinueDraft(recentDocument.id)}
              className="text-xs font-medium ui-text-soft transition-colors hover:text-[#1A64FF]"
            >
              Continue draft: {recentDocument.title}
            </button>
          </div>
        )}

        <div
          className={clsx(
            'overflow-hidden transition-all duration-250 ease-out',
            forkOpen && selectedMode
              ? 'mt-6 max-h-32 translate-y-0 opacity-100'
              : 'pointer-events-none max-h-0 -translate-y-1 opacity-0',
          )}
        >
          <form
            onSubmit={handleCreate}
            className="flex max-w-lg flex-col gap-3 border-t ui-border pt-4 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              aria-label="Document title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={selectedMode === 'resume' ? 'Resume title' : 'CV title'}
              className="ui-border ui-surface h-10 flex-1 rounded-xl border px-3 text-sm focus:border-[#1A64FF] focus:outline-none"
            />

            <label className="inline-flex items-center gap-2 text-xs ui-text-muted">
              <input
                type="checkbox"
                checked={startBlank}
                onChange={(e) => setStartBlank(e.target.checked)}
                className="rounded border-slate-300 accent-[#1A64FF]"
              />
              <span>Start blank</span>
            </label>

            <button
              type="submit"
              className="btn-primary h-10 rounded-xl px-5 text-sm font-medium"
            >
              Create
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
