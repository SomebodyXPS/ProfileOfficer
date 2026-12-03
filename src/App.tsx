import { useCallback, useEffect, useRef, useState } from 'react';
import { Preloader } from './components/Loader';
import {
  SettingsModal,
  type AppSettings,
  type ThemePreference,
} from './components/SettingsModal';
import { TopNav, type AppView } from './components/Navbar';
import {
  createDocument,
  deleteDocument,
  duplicateDocument,
  getAllDocuments,
  getDocumentById,
  getMetaValue,
  getStorageStatus,
  setMetaValue,
  updateDocument,
  type StorageStatus,
} from './db/docs';
import { parseImportedJson } from './lib/jsonIO';
import {
  createBlankDocument,
  createDefaultCV,
  createDefaultResume,
} from './lib/defaults';
import { useAutosave } from './hooks/useAutosave';
import { DashboardPage } from './pages/Documents';
import { EditorPage } from './pages/Editor';
import { LandingPage } from './pages/Home';
import type { DocumentMode, PageFormat, ProfileDocument } from './types/document';

const LAST_DOC_META_KEY = 'lastActiveDocumentId';
const THEME_META_KEY = 'themePreference';
const PAPER_META_KEY = 'defaultPageFormat';

function resolveIsDark(pref: ThemePreference): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [documents, setDocuments] = useState<ProfileDocument[]>([]);
  const [activeDoc, setActiveDoc] = useState<ProfileDocument | null>(null);
  const [recentDoc, setRecentDoc] = useState<ProfileDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'light',
    defaultPageFormat: 'a4',
  });
  const [storageStatus, setStorageStatus] = useState<StorageStatus>(() =>
    getStorageStatus(),
  );

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const isDark = resolveIsDark(settings.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const refreshDocuments = useCallback(async () => {
    const all = await getAllDocuments();
    setDocuments(all);
    const lastId = await getMetaValue(LAST_DOC_META_KEY);
    const preferred = (lastId && all.find((d) => d.id === lastId)) || all[0] || null;
    setRecentDoc(preferred);
    setStorageStatus(getStorageStatus());
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [savedTheme, savedPaper] = await Promise.all([
        getMetaValue(THEME_META_KEY),
        getMetaValue(PAPER_META_KEY),
      ]);
      if (active) {
        setSettings({
          theme:
            savedTheme === 'dark' || savedTheme === 'system' || savedTheme === 'light'
              ? savedTheme
              : 'light',
          defaultPageFormat: savedPaper === 'letter' ? 'letter' : 'a4',
        });
      }
      await refreshDocuments();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshDocuments]);

  const handleSaved = useCallback((saved: ProfileDocument) => {
    setDocuments((prev) => {
      const next = prev.some((d) => d.id === saved.id)
        ? prev.map((d) => (d.id === saved.id ? saved : d))
        : [saved, ...prev];
      return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    });
    setRecentDoc(saved);
    setStorageStatus(getStorageStatus());
  }, []);

  const { status: saveStatus, errorMessage: saveError, flush } = useAutosave(activeDoc, {
    delayMs: 600,
    enabled: view === 'editor' && activeDoc !== null,
    onSaved: handleSaved,
  });

  const openEditorWith = async (doc: ProfileDocument) => {
    setActiveDoc(doc);
    setView('editor');
    await setMetaValue(LAST_DOC_META_KEY, doc.id);
  };

  const handleOpenById = async (id: string) => {
    const found = await getDocumentById(id);
    if (!found) {
      setBannerMessage('Could not load that document from local storage.');
      return;
    }
    await openEditorWith(found);
  };

  const handleCreateDocument = async (
    mode: DocumentMode,
    options: { title: string; blank: boolean },
  ) => {
    const base = options.blank
      ? createBlankDocument(mode, options.title)
      : mode === 'resume'
        ? createDefaultResume(options.title || undefined)
        : createDefaultCV(options.title || undefined);

    const starter: ProfileDocument = {
      ...base,
      design: {
        ...base.design,
        pageFormat: settings.defaultPageFormat as PageFormat,
      },
    };

    const created = await createDocument(starter);
    await refreshDocuments();
    await openEditorWith(created);
  };

  const handleNavigate = async (nextView: AppView) => {
    if (view === 'editor' && nextView !== 'editor') {
      await flush();
      await refreshDocuments();
    }
    setView(nextView);
  };

  const handleSaveSettings = async (next: AppSettings) => {
    setSettings(next);
    await Promise.all([
      setMetaValue(THEME_META_KEY, next.theme),
      setMetaValue(PAPER_META_KEY, next.defaultPageFormat),
    ]);
  };

  const handleToggleTheme = async () => {
    const nextTheme: ThemePreference = isDark ? 'light' : 'dark';
    await handleSaveSettings({ ...settings, theme: nextTheme });
  };

  const handleRename = async (doc: ProfileDocument, nextTitle: string) => {
    const updated = await updateDocument({ ...doc, title: nextTitle });
    if (activeDoc?.id === updated.id) {
      setActiveDoc(updated);
    }
    await refreshDocuments();
  };

  const handleDuplicate = async (id: string) => {
    await duplicateDocument(id);
    await refreshDocuments();
  };

  const handleDelete = async (id: string) => {
    await deleteDocument(id);
    if (activeDoc?.id === id) {
      setActiveDoc(null);
      setView('dashboard');
    }
    await refreshDocuments();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const text = await file.text();
    const result = parseImportedJson(text);
    if (!result.ok) {
      setBannerMessage(result.error);
      return;
    }

    for (const importedDoc of result.documents) {
      await createDocument(importedDoc);
    }
    await refreshDocuments();
    setBannerMessage(
      `Imported ${result.documents.length} document${result.documents.length > 1 ? 's' : ''}.`,
    );

    if (result.documents.length === 1) {
      await openEditorWith(result.documents[0]);
    } else {
      setView('dashboard');
    }
  };

  return (
    <div className="ui-page min-h-screen">
      {view !== 'editor' && (
        <TopNav
          currentView={view}
          documentCount={documents.length}
          isDark={isDark}
          onNavigate={(v) => void handleNavigate(v)}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleTheme={() => void handleToggleTheme()}
          onImportClick={() => importInputRef.current?.click()}
        />
      )}

      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        onChange={(e) => void handleImportFile(e)}
        className="hidden"
      />

      {storageStatus.mode === 'memory-fallback' && storageStatus.message && (
        <div className="no-print border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          {storageStatus.message}
        </div>
      )}

      {bannerMessage && (
        <div className="no-print border-b border-blue-200 bg-blue-50 px-4 py-2 text-xs text-slate-800">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
            <span>{bannerMessage}</span>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              className="font-medium text-[#1A64FF] hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <Preloader />
      ) : view === 'landing' ? (
        <LandingPage
          recentDocument={recentDoc}
          onCreateDocument={(mode, opts) => void handleCreateDocument(mode, opts)}
          onContinueDraft={(id) => void handleOpenById(id)}
        />
      ) : view === 'dashboard' ? (
        <DashboardPage
          documents={documents}
          onOpenDocument={(id) => void handleOpenById(id)}
          onCreateNew={(mode) =>
            void handleCreateDocument(mode, { title: '', blank: false })
          }
          onRenameDocument={handleRename}
          onDuplicateDocument={handleDuplicate}
          onDeleteDocument={handleDelete}
        />
      ) : activeDoc ? (
        <EditorPage
          doc={activeDoc}
          saveStatus={saveStatus}
          saveError={saveError}
          onChange={setActiveDoc}
          onBack={() => void handleNavigate('dashboard')}
          onHome={() => void handleNavigate('landing')}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : null}

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSaveSettings={handleSaveSettings}
      />
    </div>
  );
}
