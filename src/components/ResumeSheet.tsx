import clsx from 'clsx';
import type { CSSProperties } from 'react';
import type { EntryItem, FontFamilyId, ProfileDocument, Section } from '../types/document';

const FONT_STACKS: Record<FontFamilyId, string> = {
  sans: "'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif",
  serif: "'Source Serif 4', 'Georgia', ui-serif, serif",
  editorial: "'Newsreader', 'Georgia', ui-serif, serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
};

const PAGE_DIMENSIONS = {
  a4: { widthMm: 210, heightMm: 297 },
  letter: { widthMm: 215.9, heightMm: 279.4 },
};

function formatDateRange(item: EntryItem): string {
  const start = item.startDate.trim();
  const end = item.current ? 'Present' : item.endDate.trim();
  if (start && end) return `${start} - ${end}`;
  return start || end;
}

function renderEntry(item: EntryItem, accentColor: string, compact: boolean) {
  const dateRange = formatDateRange(item);
  const hasHeader = item.title || item.subtitle || dateRange || item.location;

  return (
    <div key={item.id} className={clsx('doc-entry', compact ? 'mb-2' : 'mb-3')}>
      {hasHeader && (
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <div className="min-w-0">
            {item.title && (
              <span className="font-semibold text-slate-900">{item.title}</span>
            )}
            {item.subtitle && (
              <span className="text-slate-700">
                {item.title ? ' · ' : ''}
                {item.subtitle}
              </span>
            )}
            {item.meta && (
              <span className="text-slate-500 text-[0.9em]">
                {item.title || item.subtitle ? ' · ' : ''}
                {item.meta}
              </span>
            )}
          </div>
          {(dateRange || item.location) && (
            <div className="text-right text-[0.88em] text-slate-500 shrink-0">
              {[dateRange, item.location].filter(Boolean).join(' · ')}
            </div>
          )}
        </div>
      )}

      {item.url && (
        <div className="text-[0.86em] break-all" style={{ color: accentColor }}>
          {item.url}
        </div>
      )}

      {item.description && (
        <p className="mt-1 text-slate-700 whitespace-pre-line">{item.description}</p>
      )}

      {item.highlights.length > 0 && (
        <ul className="mt-1 list-disc pl-4 space-y-0.5 text-slate-700">
          {item.highlights
            .filter((line) => line.trim().length > 0)
            .map((line, index) => (
              <li key={index}>{line}</li>
            ))}
        </ul>
      )}

      {item.tags.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {item.tags
            .filter((tag) => tag.trim().length > 0)
            .map((tag, index) => (
              <span
                key={index}
                className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[0.82em] text-slate-700"
              >
                {tag}
              </span>
            ))}
        </div>
      )}
    </div>
  );
}

function renderSectionBlock(
  section: Section,
  doc: ProfileDocument,
  template: ProfileDocument['design']['template'],
) {
  const { accentColor, sectionSpacing } = doc.design;
  const headingStyle: CSSProperties =
    template === 'modern'
      ? { color: accentColor, borderBottomColor: accentColor }
      : template === 'academic'
        ? { color: '#0f172a', borderBottomColor: '#0f172a' }
        : { color: '#0f172a', borderBottomColor: '#e2e8f0' };

  return (
    <section
      key={section.id}
      style={{ marginTop: `${sectionSpacing}px` }}
      className="first:mt-0"
    >
      <h2
        style={headingStyle}
        className={clsx(
          'doc-section-heading mb-2 pb-1 font-semibold',
          template === 'academic'
            ? 'border-b text-[0.95em] uppercase tracking-wider'
            : template === 'modern'
              ? 'border-b-2 text-[0.92em] uppercase tracking-wider'
              : 'border-b text-[0.9em] uppercase tracking-widest',
        )}
      >
        {section.title}
      </h2>

      {section.kind === 'summary' ? (
        section.content && (
          <p className="text-slate-700 whitespace-pre-line">{section.content}</p>
        )
      ) : (
        <div>
          {section.items.map((item) =>
            renderEntry(item, accentColor, template === 'minimal'),
          )}
        </div>
      )}
    </section>
  );
}

interface DocumentRendererProps {
  doc: ProfileDocument;
  scale?: number;
}

export function DocumentRenderer({ doc, scale = 1 }: DocumentRendererProps) {
  const { personal, design, sections } = doc;
  const dims = PAGE_DIMENSIONS[design.pageFormat];
  const visibleSections = sections.filter((section) => section.visible);

  const contactItems = [
    personal.email,
    personal.phone,
    personal.location,
    personal.website,
    ...personal.links.map((l) => (l.label && l.url ? `${l.label}: ${l.url}` : l.url || l.label)),
  ].filter((val) => val.trim().length > 0);

  const sheetStyle: CSSProperties = {
    width: `${dims.widthMm}mm`,
    minHeight: `${dims.heightMm}mm`,
    padding: design.template === 'sidebar' ? '0mm' : `${design.marginMm}mm`,
    fontFamily: FONT_STACKS[design.fontFamily],
    fontSize: `${design.fontSizePt}pt`,
    lineHeight: design.lineHeight,
    transform: scale === 1 ? undefined : `scale(${scale})`,
    transformOrigin: 'top center',
  };

  const sidebarKinds = new Set(['skills', 'languages', 'certifications']);
  const sidebarSections = visibleSections.filter((s) => sidebarKinds.has(s.kind));
  const mainSections = visibleSections.filter((s) => !sidebarKinds.has(s.kind));

  const renderHeader = (centered: boolean) => (
    <header
      className={clsx(
        'mb-4 pb-3',
        centered ? 'text-center border-b border-slate-300' : 'border-b border-slate-200',
      )}
    >
      <div className={clsx('flex gap-4', centered ? 'flex-col items-center' : 'items-start justify-between')}>
        <div className="min-w-0">
          <h1
            className="font-bold tracking-tight text-slate-950"
            style={{ fontSize: '1.85em', lineHeight: 1.15 }}
          >
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.headline && (
            <p
              className="mt-1 font-medium"
              style={{
                fontSize: '1.08em',
                color: design.template === 'academic' ? '#334155' : design.accentColor,
              }}
            >
              {personal.headline}
            </p>
          )}
        </div>
        {personal.photoDataUrl && (
          <img
            src={personal.photoDataUrl}
            alt={personal.fullName || 'Profile photo'}
            className="h-16 w-16 rounded-md object-cover border border-slate-200 shrink-0"
          />
        )}
      </div>

      {contactItems.length > 0 && (
        <div
          className={clsx(
            'mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.88em] text-slate-600',
            centered && 'justify-center',
          )}
        >
          {contactItems.map((item, idx) => (
            <span key={idx}>{item}</span>
          ))}
        </div>
      )}
    </header>
  );

  return (
    <article
      style={sheetStyle}
      className="print-sheet sheet-shadow bg-white text-slate-900 select-text"
    >
      {design.template === 'sidebar' ? (
        <div
          className="grid min-h-full"
          style={{
            gridTemplateColumns: '32% 68%',
            minHeight: `${dims.heightMm}mm`,
          }}
        >
          <aside
            className="bg-slate-50 border-r border-slate-200 text-slate-800"
            style={{ padding: `${design.marginMm}mm` }}
          >
            {personal.photoDataUrl && (
              <img
                src={personal.photoDataUrl}
                alt={personal.fullName || 'Profile photo'}
                className="mb-4 h-20 w-20 rounded-md object-cover border border-slate-200"
              />
            )}
            <h1 className="font-bold text-slate-950" style={{ fontSize: '1.55em', lineHeight: 1.15 }}>
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.headline && (
              <p className="mt-1 font-medium text-[0.95em]" style={{ color: design.accentColor }}>
                {personal.headline}
              </p>
            )}
            {contactItems.length > 0 && (
              <div className="mt-4 space-y-1 border-t border-slate-200 pt-3 text-[0.86em] text-slate-600">
                {contactItems.map((item, idx) => (
                  <div key={idx} className="break-words">
                    {item}
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4">
              {sidebarSections.map((section) => renderSectionBlock(section, doc, 'sidebar'))}
            </div>
          </aside>

          <main style={{ padding: `${design.marginMm}mm` }}>
            {mainSections.map((section) => renderSectionBlock(section, doc, 'sidebar'))}
          </main>
        </div>
      ) : (
        <div>
          {renderHeader(design.template === 'academic')}
          <div
            className={clsx(
              design.columns === 2 && 'grid grid-cols-2 gap-x-6 items-start',
            )}
          >
            {visibleSections.map((section) => renderSectionBlock(section, doc, design.template))}
          </div>
        </div>
      )}
    </article>
  );
}
