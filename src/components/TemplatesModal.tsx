import clsx from 'clsx';
import { Check, X } from 'lucide-react';
import type { TemplateId } from '../types/document';
import { TemplateMiniPreview } from './Logo';

interface TemplateGalleryModalProps {
  open: boolean;
  selectedTemplate: TemplateId;
  accentColor: string;
  onSelect: (template: TemplateId) => void;
  onClose: () => void;
}

const TEMPLATE_ITEMS: { id: TemplateId; label: string }[] = [
  { id: 'minimal', label: 'Minimal' },
  { id: 'modern', label: 'Modern' },
  { id: 'sidebar', label: 'Sidebar' },
  { id: 'academic', label: 'Academic' },
];

export function TemplateGalleryModal({
  open,
  selectedTemplate,
  accentColor,
  onSelect,
  onClose,
}: TemplateGalleryModalProps) {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Choose template"
    >
      <div className="ui-surface w-full max-w-3xl rounded-2xl border p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">Templates</h2>
            <p className="mt-0.5 text-xs ui-text-soft">
              Choose a template for your document.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close templates"
            className="rounded-lg p-1.5 ui-text-soft hover:bg-slate-100/70"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {TEMPLATE_ITEMS.map((tpl) => {
            const active = selectedTemplate === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  onSelect(tpl.id);
                  onClose();
                }}
                className="group text-left"
              >
                <div
                  className={clsx(
                    'relative aspect-[3/4] w-full overflow-hidden rounded-xl border p-2 transition-all',
                    active
                      ? 'border-[#1A64FF] bg-blue-50/40 ring-2 ring-[#1A64FF]'
                      : 'ui-border bg-slate-50/70 group-hover:border-slate-300',
                  )}
                >
                  <TemplateMiniPreview template={tpl.id} accentColor={accentColor} />
                  {active && (
                    <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1A64FF] text-white shadow-xs">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs font-medium">{tpl.label}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
