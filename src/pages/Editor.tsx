import clsx from 'clsx';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  Check,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Layers,
  Loader2,
  Maximize2,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Upload,
  User,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { BrandMark, TemplateMiniPreview } from '../components/Logo';
import { TemplateGalleryModal } from '../components/TemplatesModal';
import { exportDocumentJson } from '../lib/jsonIO';
import {
  SECTION_LABELS,
  createEmptyEntry,
  createEmptyLink,
  createEmptySection,
} from '../lib/defaults';
import type { SaveStatus } from '../hooks/useAutosave';
import { DocumentRenderer } from '../components/ResumeSheet';
import type {
  DesignConfig,
  EntryItem,
  FontFamilyId,
  PersonalInfo,
  ProfileDocument,
  Section,
  SectionKind,
  TemplateId,
} from '../types/document';

interface EditorPageProps {
  doc: ProfileDocument;
  saveStatus: SaveStatus;
  saveError: string | null;
  onChange: (next: ProfileDocument) => void;
  onBack: () => void;
  onHome: () => void;
  onOpenSettings: () => void;
}

const EDITOR_SWATCHES = ['#1A64FF', '#7C3AED', '#10B981', '#F59E0B', '#64748B'];

const ALL_SECTION_KINDS: SectionKind[] = [
  'summary',
  'experience',
  'education',
  'projects',
  'skills',
  'certifications',
  'languages',
  'publications',
  'awards',
  'custom',
];

const SECTION_ICONS: Record<SectionKind, typeof FileText> = {
  summary: FileText,
  experience: Briefcase,
  education: GraduationCap,
  projects: FolderKanban,
  skills: Wrench,
  certifications: Award,
  languages: Globe,
  publications: BookOpen,
  awards: Award,
  custom: Layers,
};

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [picked] = copy.splice(index, 1);
  copy.splice(target, 0, picked);
  return copy;
}

export function EditorPage({
  doc,
  saveStatus,
  saveError,
  onChange,
  onBack,
  onHome,
  onOpenSettings,
}: EditorPageProps) {
  const [leftTab, setLeftTab] = useState<'content' | 'design' | 'settings'>('content');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [editingTarget, setEditingTarget] = useState<string | null>(null);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [previewScale, setPreviewScale] = useState<number>(0.78);

  const updatePersonal = (patch: Partial<PersonalInfo>) => {
    onChange({
      ...doc,
      personal: { ...doc.personal, ...patch },
    });
  };

  const updateDesign = (patch: Partial<DesignConfig>) => {
    onChange({
      ...doc,
      design: { ...doc.design, ...patch },
    });
  };

  const updateSection = (sectionId: string, updater: (section: Section) => Section) => {
    onChange({
      ...doc,
      sections: doc.sections.map((sec) => (sec.id === sectionId ? updater(sec) : sec)),
    });
  };

  const updateEntry = (
    sectionId: string,
    entryId: string,
    patch: Partial<EntryItem>,
  ) => {
    updateSection(sectionId, (sec) => ({
      ...sec,
      items: sec.items.map((item) =>
        item.id === entryId ? { ...item, ...patch } : item,
      ),
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updatePersonal({ photoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddSection = (kind: SectionKind) => {
    const created = createEmptySection(kind);
    onChange({
      ...doc,
      sections: [...doc.sections, created],
    });
    setAddMenuOpen(false);
    setEditingTarget(created.id);
  };

  const activeSection = doc.sections.find((s) => s.id === editingTarget) ?? null;

  return (
    <div className="ui-page animate-page-enter flex min-h-screen flex-col">
      <header className="no-print ui-surface ui-border sticky top-0 z-30 border-b px-4 py-2.5 sm:px-5">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onHome}
              className="shrink-0 transition-opacity hover:opacity-85"
            >
              <BrandMark size="sm" />
            </button>

            <div className="relative hidden sm:flex items-center">
              <input
                type="text"
                aria-label="Document title"
                value={doc.title}
                onChange={(e) => onChange({ ...doc, title: e.target.value })}
                className="ui-border ui-surface h-8 w-52 rounded-lg border pl-3 pr-7 text-xs font-medium focus:border-[#1A64FF] focus:outline-none"
              />
              <Pencil className="pointer-events-none absolute right-2.5 h-3 w-3 ui-text-soft" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 text-xs">
              {saveStatus === 'saving' && (
                <span className="inline-flex items-center gap-1 ui-text-soft">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1A64FF]" />
                  <span className="hidden sm:inline">Saving</span>
                </span>
              )}
              {saveStatus === 'saved' && (
                <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                  <Check className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Saved</span>
                </span>
              )}
              {saveStatus === 'error' && (
                <span className="text-red-600">{saveError || 'Save failed'}</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>

            <div className="relative">
              <button
                type="button"
                aria-label="More document options"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border ui-border ui-surface ui-text-muted hover:border-slate-300"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>

              {moreMenuOpen && (
                <div className="ui-surface ui-border absolute right-0 top-9 z-30 w-44 rounded-xl border p-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      exportDocumentJson(doc);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ui-text-muted hover:bg-slate-100/70"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setGalleryOpen(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ui-text-muted hover:bg-slate-100/70"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Browse Templates</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ui-text-muted hover:bg-slate-100/70"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span>Settings</span>
                  </button>
                  <div className="my-1 border-t ui-border" />
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      onBack();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ui-text-muted hover:bg-slate-100/70"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>My Documents</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex gap-1.5 lg:hidden">
          {(['editor', 'preview'] as const).map((pane) => (
            <button
              key={pane}
              type="button"
              onClick={() => setMobilePane(pane)}
              className={clsx(
                'flex-1 rounded-lg py-1.5 text-xs font-medium capitalize',
                mobilePane === pane
                  ? 'bg-[#1A64FF] text-white'
                  : 'ui-subtle ui-text-muted',
              )}
            >
              {pane}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1600px] flex-1 lg:grid-cols-[330px_1fr_256px]">
        <aside
          className={clsx(
            'no-print ui-surface ui-border flex flex-col border-r lg:h-[calc(100vh-3.35rem)]',
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex',
          )}
        >
          <div className="ui-border grid grid-cols-3 border-b px-3 pt-2">
            {(['content', 'design', 'settings'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setLeftTab(tab)}
                className={clsx(
                  'border-b-2 pb-2.5 text-xs font-medium capitalize transition-colors',
                  leftTab === tab
                    ? 'border-[#1A64FF] text-[#1A64FF]'
                    : 'border-transparent ui-text-soft hover:text-slate-900',
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {leftTab === 'content' && editingTarget === null && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setEditingTarget('personal')}
                  className="ui-border flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors hover:border-[#1A64FF]/50 hover:bg-blue-50/30"
                >
                  <span className="flex items-center gap-2.5 text-xs font-medium">
                    <User className="h-4 w-4 ui-text-soft" />
                    <span>Personal Information</span>
                  </span>
                  <ChevronRight className="h-4 w-4 ui-text-soft" />
                </button>

                {doc.sections.map((section) => {
                  const Icon = SECTION_ICONS[section.kind] || FileText;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => setEditingTarget(section.id)}
                      className={clsx(
                        'ui-border flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors hover:border-[#1A64FF]/50 hover:bg-blue-50/30',
                        !section.visible && 'opacity-55',
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0 text-xs font-medium">
                        <Icon className="h-4 w-4 shrink-0 ui-text-soft" />
                        <span className="truncate">
                          {section.title || SECTION_LABELS[section.kind]}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 ui-text-soft" />
                    </button>
                  );
                })}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setAddMenuOpen((prev) => !prev)}
                    className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/50 text-xs font-medium text-[#1A64FF] transition-colors hover:bg-blue-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Section</span>
                  </button>

                  {addMenuOpen && (
                    <div className="ui-surface ui-border mt-2 grid grid-cols-2 gap-1.5 rounded-xl border p-2">
                      {ALL_SECTION_KINDS.map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => handleAddSection(kind)}
                          className="rounded-lg px-2.5 py-1.5 text-left text-xs ui-text-muted hover:bg-blue-50 hover:text-[#1A64FF]"
                        >
                          + {SECTION_LABELS[kind]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {leftTab === 'content' && editingTarget === 'personal' && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setEditingTarget(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A64FF] hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Sections</span>
                </button>

                <h2 className="text-sm font-semibold">Personal Information</h2>

                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-medium ui-text-soft">Full Name</label>
                    <input
                      type="text"
                      value={doc.personal.fullName}
                      onChange={(e) => updatePersonal({ fullName: e.target.value })}
                      className="ui-border ui-surface mt-1 h-8 w-full rounded-lg border px-2.5 text-xs focus:border-[#1A64FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium ui-text-soft">Headline</label>
                    <input
                      type="text"
                      value={doc.personal.headline}
                      onChange={(e) => updatePersonal({ headline: e.target.value })}
                      className="ui-border ui-surface mt-1 h-8 w-full rounded-lg border px-2.5 text-xs focus:border-[#1A64FF] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium ui-text-soft">Email</label>
                      <input
                        type="email"
                        value={doc.personal.email}
                        onChange={(e) => updatePersonal({ email: e.target.value })}
                        className="ui-border ui-surface mt-1 h-8 w-full rounded-lg border px-2.5 text-xs focus:border-[#1A64FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium ui-text-soft">Phone</label>
                      <input
                        type="text"
                        value={doc.personal.phone}
                        onChange={(e) => updatePersonal({ phone: e.target.value })}
                        className="ui-border ui-surface mt-1 h-8 w-full rounded-lg border px-2.5 text-xs focus:border-[#1A64FF] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium ui-text-soft">Location</label>
                      <input
                        type="text"
                        value={doc.personal.location}
                        onChange={(e) => updatePersonal({ location: e.target.value })}
                        className="ui-border ui-surface mt-1 h-8 w-full rounded-lg border px-2.5 text-xs focus:border-[#1A64FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium ui-text-soft">Website</label>
                      <input
                        type="text"
                        value={doc.personal.website}
                        onChange={(e) => updatePersonal({ website: e.target.value })}
                        className="ui-border ui-surface mt-1 h-8 w-full rounded-lg border px-2.5 text-xs focus:border-[#1A64FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t ui-border pt-2.5">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#1A64FF] hover:underline">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{doc.personal.photoDataUrl ? 'Replace photo' : 'Upload photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {doc.personal.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => updatePersonal({ photoDataUrl: undefined })}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="border-t ui-border pt-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium ui-text-soft">Links</span>
                      <button
                        type="button"
                        onClick={() =>
                          updatePersonal({
                            links: [...doc.personal.links, createEmptyLink()],
                          })
                        }
                        className="text-xs font-medium text-[#1A64FF] hover:underline"
                      >
                        + Add link
                      </button>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {doc.personal.links.map((link) => (
                        <div key={link.id} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="Label"
                            value={link.label}
                            onChange={(e) =>
                              updatePersonal({
                                links: doc.personal.links.map((l) =>
                                  l.id === link.id ? { ...l, label: e.target.value } : l,
                                ),
                              })
                            }
                            className="ui-border ui-surface h-7 w-20 rounded border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="https://..."
                            value={link.url}
                            onChange={(e) =>
                              updatePersonal({
                                links: doc.personal.links.map((l) =>
                                  l.id === link.id ? { ...l, url: e.target.value } : l,
                                ),
                              })
                            }
                            className="ui-border ui-surface h-7 flex-1 rounded border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                          />
                          <button
                            type="button"
                            aria-label="Delete link"
                            onClick={() =>
                              updatePersonal({
                                links: doc.personal.links.filter((l) => l.id !== link.id),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {leftTab === 'content' && activeSection && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setEditingTarget(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A64FF] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>All Sections</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {(() => {
                      const idx = doc.sections.findIndex((s) => s.id === activeSection.id);
                      return (
                        <>
                          <button
                            type="button"
                            title="Move up"
                            disabled={idx <= 0}
                            onClick={() =>
                              onChange({
                                ...doc,
                                sections: moveItem(doc.sections, idx, -1),
                              })
                            }
                            className="rounded p-1 ui-text-soft hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Move down"
                            disabled={idx === doc.sections.length - 1}
                            onClick={() =>
                              onChange({
                                ...doc,
                                sections: moveItem(doc.sections, idx, 1),
                              })
                            }
                            className="rounded p-1 ui-text-soft hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </>
                      );
                    })()}

                    <button
                      type="button"
                      title={activeSection.visible ? 'Hide section' : 'Show section'}
                      onClick={() =>
                        updateSection(activeSection.id, (sec) => ({
                          ...sec,
                          visible: !sec.visible,
                        }))
                      }
                      className="rounded p-1 ui-text-soft hover:bg-slate-100"
                    >
                      {activeSection.visible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      title="Delete section"
                      onClick={() => {
                        onChange({
                          ...doc,
                          sections: doc.sections.filter((s) => s.id !== activeSection.id),
                        });
                        setEditingTarget(null);
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium ui-text-soft">
                    Section Title
                  </label>
                  <input
                    type="text"
                    value={activeSection.title}
                    onChange={(e) =>
                      updateSection(activeSection.id, (sec) => ({
                        ...sec,
                        title: e.target.value,
                      }))
                    }
                    className="ui-border ui-surface mt-1 h-8 w-full rounded-lg border px-2.5 text-xs font-medium focus:border-[#1A64FF] focus:outline-none"
                  />
                </div>

                {activeSection.kind === 'summary' ? (
                  <div>
                    <label className="block text-[11px] font-medium ui-text-soft">
                      Summary
                    </label>
                    <textarea
                      rows={5}
                      value={activeSection.content}
                      onChange={(e) =>
                        updateSection(activeSection.id, (sec) => ({
                          ...sec,
                          content: e.target.value,
                        }))
                      }
                      className="ui-border ui-surface mt-1 w-full rounded-lg border p-2.5 text-xs focus:border-[#1A64FF] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeSection.items.map((item, itemIdx) => (
                      <div
                        key={item.id}
                        className="ui-border ui-subtle space-y-2 rounded-xl border p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold ui-text-soft">
                            Entry {itemIdx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={itemIdx === 0}
                              onClick={() =>
                                updateSection(activeSection.id, (sec) => ({
                                  ...sec,
                                  items: moveItem(sec.items, itemIdx, -1),
                                }))
                              }
                              className="p-0.5 ui-text-soft disabled:opacity-30"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={itemIdx === activeSection.items.length - 1}
                              onClick={() =>
                                updateSection(activeSection.id, (sec) => ({
                                  ...sec,
                                  items: moveItem(sec.items, itemIdx, 1),
                                }))
                              }
                              className="p-0.5 ui-text-soft disabled:opacity-30"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              title="Duplicate entry"
                              onClick={() =>
                                updateSection(activeSection.id, (sec) => {
                                  const clone: EntryItem = {
                                    ...structuredClone(item),
                                    id: createEmptyEntry().id,
                                  };
                                  const next = [...sec.items];
                                  next.splice(itemIdx + 1, 0, clone);
                                  return { ...sec, items: next };
                                })
                              }
                              className="p-0.5 ui-text-soft hover:text-[#1A64FF]"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              title="Delete entry"
                              onClick={() =>
                                updateSection(activeSection.id, (sec) => ({
                                  ...sec,
                                  items: sec.items.filter((x) => x.id !== item.id),
                                }))
                              }
                              className="p-0.5 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          placeholder="Title / Role / Degree"
                          value={item.title}
                          onChange={(e) =>
                            updateEntry(activeSection.id, item.id, { title: e.target.value })
                          }
                          className="ui-border ui-surface h-8 w-full rounded-lg border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                        />

                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            placeholder="Organization / Issuer"
                            value={item.subtitle}
                            onChange={(e) =>
                              updateEntry(activeSection.id, item.id, {
                                subtitle: e.target.value,
                              })
                            }
                            className="ui-border ui-surface h-8 rounded-lg border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Detail / GPA"
                            value={item.meta}
                            onChange={(e) =>
                              updateEntry(activeSection.id, item.id, { meta: e.target.value })
                            }
                            className="ui-border ui-surface h-8 rounded-lg border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                          <input
                            type="text"
                            placeholder="Start"
                            value={item.startDate}
                            onChange={(e) =>
                              updateEntry(activeSection.id, item.id, {
                                startDate: e.target.value,
                              })
                            }
                            className="ui-border ui-surface h-8 rounded-lg border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="End"
                            disabled={item.current}
                            value={item.current ? 'Present' : item.endDate}
                            onChange={(e) =>
                              updateEntry(activeSection.id, item.id, {
                                endDate: e.target.value,
                              })
                            }
                            className="ui-border ui-surface h-8 rounded-lg border px-2 text-xs disabled:opacity-50 focus:border-[#1A64FF] focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Location"
                            value={item.location}
                            onChange={(e) =>
                              updateEntry(activeSection.id, item.id, {
                                location: e.target.value,
                              })
                            }
                            className="ui-border ui-surface h-8 rounded-lg border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                          />
                        </div>

                        <label className="inline-flex items-center gap-1.5 text-[11px] ui-text-muted">
                          <input
                            type="checkbox"
                            checked={item.current}
                            onChange={(e) =>
                              updateEntry(activeSection.id, item.id, {
                                current: e.target.checked,
                              })
                            }
                            className="rounded border-slate-300 accent-[#1A64FF]"
                          />
                          <span>Current / Present</span>
                        </label>

                        <textarea
                          rows={2}
                          placeholder="Short description"
                          value={item.description}
                          onChange={(e) =>
                            updateEntry(activeSection.id, item.id, {
                              description: e.target.value,
                            })
                          }
                          className="ui-border ui-surface w-full rounded-lg border p-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                        />

                        <textarea
                          rows={3}
                          placeholder="Bullet highlights (one per line)"
                          value={item.highlights.join('\n')}
                          onChange={(e) =>
                            updateEntry(activeSection.id, item.id, {
                              highlights: e.target.value.split('\n'),
                            })
                          }
                          className="ui-border ui-surface w-full rounded-lg border p-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                        />

                        <input
                          type="text"
                          placeholder="Tags (comma-separated)"
                          value={item.tags.join(', ')}
                          onChange={(e) =>
                            updateEntry(activeSection.id, item.id, {
                              tags: e.target.value.split(',').map((t) => t.trimStart()),
                            })
                          }
                          className="ui-border ui-surface h-8 w-full rounded-lg border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                        />

                        <input
                          type="text"
                          placeholder="URL (optional)"
                          value={item.url}
                          onChange={(e) =>
                            updateEntry(activeSection.id, item.id, { url: e.target.value })
                          }
                          className="ui-border ui-surface h-8 w-full rounded-lg border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                        />
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        updateSection(activeSection.id, (sec) => ({
                          ...sec,
                          items: [...sec.items, createEmptyEntry()],
                        }))
                      }
                      className="flex h-8 w-full items-center justify-center gap-1 rounded-xl border border-dashed border-blue-300 text-xs font-medium text-[#1A64FF] hover:bg-blue-50/50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Entry</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {leftTab === 'design' && (
              <div className="space-y-5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider ui-text-soft">
                    Paper Size
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(['a4', 'letter'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => updateDesign({ pageFormat: fmt })}
                        className={clsx(
                          'h-8 rounded-lg border text-xs font-medium',
                          doc.design.pageFormat === fmt
                            ? 'border-[#1A64FF] bg-blue-50 text-[#1A64FF]'
                            : 'ui-border ui-text-muted',
                        )}
                      >
                        {fmt === 'a4' ? 'A4' : 'US Letter'}
                      </button>
                    ))}
                  </div>
                </div>

                {doc.design.template !== 'sidebar' && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider ui-text-soft">
                      Columns
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {([1, 2] as const).map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => updateDesign({ columns: cols })}
                          className={clsx(
                            'h-8 rounded-lg border text-xs font-medium',
                            doc.design.columns === cols
                              ? 'border-[#1A64FF] bg-blue-50 text-[#1A64FF]'
                              : 'ui-border ui-text-muted',
                          )}
                        >
                          {cols === 1 ? '1 Column' : '2 Columns'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider ui-text-soft">
                    Font Family
                  </label>
                  <select
                    value={doc.design.fontFamily}
                    onChange={(e) =>
                      updateDesign({ fontFamily: e.target.value as FontFamilyId })
                    }
                    className="ui-border ui-surface mt-2 h-8 w-full rounded-lg border px-2 text-xs focus:border-[#1A64FF] focus:outline-none"
                  >
                    <option value="sans">Inter / Clean Sans</option>
                    <option value="serif">Classic Serif</option>
                    <option value="editorial">Editorial Palatino</option>
                    <option value="mono">Technical Mono</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs ui-text-muted">
                      <span>Font Size</span>
                      <span className="tabular-nums">{doc.design.fontSizePt}pt</span>
                    </div>
                    <input
                      type="range"
                      min={8.5}
                      max={13}
                      step={0.5}
                      value={doc.design.fontSizePt}
                      onChange={(e) =>
                        updateDesign({ fontSizePt: Number(e.target.value) })
                      }
                      className="mt-1 w-full accent-[#1A64FF]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs ui-text-muted">
                      <span>Line Height</span>
                      <span className="tabular-nums">{doc.design.lineHeight}</span>
                    </div>
                    <input
                      type="range"
                      min={1.15}
                      max={1.85}
                      step={0.05}
                      value={doc.design.lineHeight}
                      onChange={(e) =>
                        updateDesign({ lineHeight: Number(e.target.value) })
                      }
                      className="mt-1 w-full accent-[#1A64FF]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs ui-text-muted">
                      <span>Margins</span>
                      <span className="tabular-nums">{doc.design.marginMm}mm</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={24}
                      step={1}
                      value={doc.design.marginMm}
                      onChange={(e) =>
                        updateDesign({ marginMm: Number(e.target.value) })
                      }
                      className="mt-1 w-full accent-[#1A64FF]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs ui-text-muted">
                      <span>Section Spacing</span>
                      <span className="tabular-nums">{doc.design.sectionSpacing}px</span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={26}
                      step={2}
                      value={doc.design.sectionSpacing}
                      onChange={(e) =>
                        updateDesign({ sectionSpacing: Number(e.target.value) })
                      }
                      className="mt-1 w-full accent-[#1A64FF]"
                    />
                  </div>
                </div>
              </div>
            )}

            {leftTab === 'settings' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider ui-text-soft">
                    Document Title
                  </label>
                  <input
                    type="text"
                    value={doc.title}
                    onChange={(e) => onChange({ ...doc, title: e.target.value })}
                    className="ui-border ui-surface mt-1.5 h-8 w-full rounded-lg border px-2.5 text-xs focus:border-[#1A64FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider ui-text-soft">
                    Document Mode
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(['resume', 'cv'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onChange({ ...doc, mode })}
                        className={clsx(
                          'h-8 rounded-lg border text-xs font-medium uppercase',
                          doc.mode === mode
                            ? 'border-[#1A64FF] bg-blue-50 text-[#1A64FF]'
                            : 'ui-border ui-text-muted',
                        )}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t ui-border pt-3 space-y-2">
                  <button
                    type="button"
                    onClick={() => exportDocumentJson(doc)}
                    className="ui-border flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border text-xs font-medium hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export This Document (.json)</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="ui-border flex h-9 w-full items-center justify-center rounded-lg border text-xs font-medium text-[#1A64FF] hover:bg-blue-50/40"
                  >
                    Open App Preferences
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        <main
          className={clsx(
            'print-stage ui-subtle flex flex-col items-center overflow-auto px-4 py-6 lg:h-[calc(100vh-3.35rem)]',
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex',
          )}
        >
          <div className="no-print ui-surface ui-border mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs shadow-xs">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setPreviewScale((s) => Math.max(0.5, Number((s - 0.1).toFixed(2))))}
              className="rounded-full p-1 ui-text-muted hover:bg-slate-100"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center font-medium tabular-nums">
              {Math.round(previewScale * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setPreviewScale((s) => Math.min(1.15, Number((s + 0.1).toFixed(2))))}
              className="rounded-full p-1 ui-text-muted hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <span className="h-3.5 w-px bg-slate-200" />
            <button
              type="button"
              aria-label="Fit preview"
              title="Reset zoom"
              onClick={() => setPreviewScale(0.78)}
              className="rounded-full p-1 ui-text-muted hover:bg-slate-100"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex justify-center pb-14">
            <DocumentRenderer doc={doc} scale={previewScale} />
          </div>
        </main>

        <aside className="no-print ui-surface ui-border hidden flex-col border-l p-4 lg:flex lg:h-[calc(100vh-3.35rem)] overflow-y-auto">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold">Template</h2>
              <button
                type="button"
                onClick={() => setGalleryOpen(true)}
                className="text-[11px] font-medium text-[#1A64FF] hover:underline"
              >
                All templates
              </button>
            </div>

            <select
              aria-label="Select template"
              value={doc.design.template}
              onChange={(e) => updateDesign({ template: e.target.value as TemplateId })}
              className="ui-border ui-surface mt-2 h-9 w-full rounded-lg border px-2.5 text-xs font-medium capitalize focus:border-[#1A64FF] focus:outline-none"
            >
              <option value="minimal">Minimal</option>
              <option value="modern">Modern</option>
              <option value="sidebar">Sidebar</option>
              <option value="academic">Academic</option>
            </select>

            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="ui-border mt-3 aspect-[3/4] w-full overflow-hidden rounded-xl border bg-slate-50 p-3 transition-all hover:border-[#1A64FF]"
            >
              <TemplateMiniPreview
                template={doc.design.template}
                accentColor={doc.design.accentColor}
              />
            </button>
          </div>

          <div className="mt-6">
            <h2 className="text-xs font-semibold">Accent Color</h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {EDITOR_SWATCHES.map((swatch) => {
                const active = doc.design.accentColor.toLowerCase() === swatch.toLowerCase();
                return (
                  <button
                    key={swatch}
                    type="button"
                    aria-label={`Accent ${swatch}`}
                    onClick={() => updateDesign({ accentColor: swatch })}
                    style={{ backgroundColor: swatch }}
                    className={clsx(
                      'h-6 w-6 rounded-full transition-transform',
                      active
                        ? 'ring-2 ring-[#1A64FF] ring-offset-2 scale-105'
                        : 'hover:scale-105',
                    )}
                  />
                );
              })}

              <input
                type="color"
                aria-label="Custom accent color"
                value={doc.design.accentColor}
                onChange={(e) => updateDesign({ accentColor: e.target.value })}
                className="h-6 w-6 cursor-pointer rounded-full border ui-border bg-transparent p-0"
              />
            </div>
          </div>
        </aside>
      </div>

      <TemplateGalleryModal
        open={galleryOpen}
        selectedTemplate={doc.design.template}
        accentColor={doc.design.accentColor}
        onSelect={(tpl) => updateDesign({ template: tpl })}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  );
}
