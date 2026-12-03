import clsx from 'clsx';
import {
  Copy,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { exportBackupJson, exportDocumentJson } from '../lib/jsonIO';
import type { DocumentMode, ProfileDocument } from '../types/document';

interface DashboardPageProps {
  documents: ProfileDocument[];
  onOpenDocument: (id: string) => void;
  onCreateNew: (mode: DocumentMode) => void;
  onRenameDocument: (doc: ProfileDocument, nextTitle: string) => Promise<void>;
  onDuplicateDocument: (id: string) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function DashboardPage({
  documents,
  onOpenDocument,
  onCreateNew,
  onRenameDocument,
  onDuplicateDocument,
  onDeleteDocument,
}: DashboardPageProps) {
  const [filterMode, setFilterMode] = useState<'all' | DocumentMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'title'>('updated');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visibleDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents
      .filter((doc) => filterMode === 'all' || doc.mode === filterMode)
      .filter(
        (doc) =>
          !q ||
          doc.title.toLowerCase().includes(q) ||
          doc.personal.fullName.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [documents, filterMode, searchQuery, sortBy]);

  const startRename = (doc: ProfileDocument) => {
    setEditingId(doc.id);
    setEditingTitle(doc.title);
  };

  const commitRename = async (doc: ProfileDocument) => {
    const clean = editingTitle.trim();
    setEditingId(null);
    if (clean && clean !== doc.title) {
      await onRenameDocument(doc, clean);
    }
  };

  return (
    <div className="animate-page-enter mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Documents</h1>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onCreateNew('resume')}
            className="btn-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Resume</span>
          </button>
          <button
            type="button"
            onClick={() => onCreateNew('cv')}
            className="btn-secondary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New CV</span>
          </button>
          {documents.length > 0 && (
            <button
              type="button"
              onClick={() => exportBackupJson(documents)}
              className="btn-secondary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export All</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-md border ui-border ui-surface p-0.5">
          {(['all', 'resume', 'cv'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              className={clsx(
                'rounded px-2.5 py-1 text-xs font-medium transition-colors',
                filterMode === mode
                  ? 'bg-[#1A64FF] text-white'
                  : 'ui-text-muted hover:text-slate-900',
              )}
            >
              {mode === 'all' ? 'All' : mode === 'cv' ? 'CV' : 'Resume'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-60">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 ui-text-soft" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="h-8 w-full rounded-md border ui-border ui-surface pl-8 pr-3 text-xs focus:border-[#1A64FF] focus:outline-none"
            />
          </div>

          <select
            aria-label="Sort documents"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'updated' | 'title')}
            className="h-8 rounded-md border ui-border ui-surface px-2 text-xs ui-text-muted focus:border-[#1A64FF] focus:outline-none"
          >
            <option value="updated">Recent</option>
            <option value="title">Name</option>
          </select>
        </div>
      </div>

      {visibleDocuments.length === 0 ? (
        <div className="ui-surface ui-border mt-6 rounded-lg border py-12 text-center">
          <p className="text-sm ui-text-muted">No documents found.</p>
        </div>
      ) : (
        <div className="ui-surface ui-border mt-5 divide-y divide-slate-200/80 overflow-hidden rounded-lg border">
          {visibleDocuments.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/60"
            >
              <div className="min-w-0 flex-1">
                {editingId === doc.id ? (
                  <input
                    autoFocus
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onBlur={() => void commitRename(doc)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void commitRename(doc);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="h-7 w-full max-w-sm rounded border border-[#1A64FF] px-2 text-sm font-medium focus:outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenDocument(doc.id)}
                    className="block truncate text-left text-sm font-medium hover:text-[#1A64FF]"
                  >
                    {doc.title}
                  </button>
                )}

                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs ui-text-soft">
                  <span className="uppercase">{doc.mode}</span>
                  <span>·</span>
                  <span className="capitalize">{doc.design.template}</span>
                  <span>·</span>
                  <span>{formatRelativeTime(doc.updatedAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onOpenDocument(doc.id)}
                  className="mr-1 rounded px-2.5 py-1 text-xs font-medium text-[#1A64FF] hover:bg-blue-50"
                >
                  Open
                </button>
                <button
                  type="button"
                  title="Rename"
                  aria-label="Rename"
                  onClick={() => startRename(doc)}
                  className="rounded p-1.5 ui-text-soft hover:bg-slate-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Duplicate"
                  aria-label="Duplicate"
                  onClick={() => void onDuplicateDocument(doc.id)}
                  className="rounded p-1.5 ui-text-soft hover:bg-slate-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Export JSON"
                  aria-label="Export JSON"
                  onClick={() => exportDocumentJson(doc)}
                  className="rounded p-1.5 ui-text-soft hover:bg-slate-100"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>

                {confirmDeleteId === doc.id ? (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      void onDeleteDocument(doc.id);
                    }}
                    className="rounded bg-red-600 px-2 py-1 text-xs font-medium text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                ) : (
                  <button
                    type="button"
                    title="Delete"
                    aria-label="Delete"
                    onClick={() => setConfirmDeleteId(doc.id)}
                    className="rounded p-1.5 ui-text-soft hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
