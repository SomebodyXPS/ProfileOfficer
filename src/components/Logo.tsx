import clsx from 'clsx';
import type { TemplateId } from '../types/document';

export function BrandMark({
  size = 'md',
  iconOnly = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  iconOnly?: boolean;
}) {
  const imgSize =
    size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';

  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src="/logo.png"
        alt="ProfileOfficer logo"
        className={clsx(
          'shrink-0 rounded-lg object-contain',
          imgSize,
        )}
      />
      {!iconOnly && (
        <span
          className={clsx(
            'font-semibold tracking-tight',
            size === 'lg' ? 'text-lg' : size === 'sm' ? 'text-sm' : 'text-[15px]',
          )}
        >
          <span>Profile</span>
          <span className="text-[#1A64FF]">Officer</span>
        </span>
      )}
    </span>
  );
}

interface TemplateMiniPreviewProps {
  template: TemplateId;
  accentColor?: string;
}

export function TemplateMiniPreview({
  template,
  accentColor = '#1A64FF',
}: TemplateMiniPreviewProps) {
  if (template === 'sidebar') {
    return (
      <div className="grid h-full w-full grid-cols-[34%_66%] overflow-hidden rounded border border-slate-200 bg-white text-[0px]">
        <div className="bg-slate-800 p-2.5 space-y-2">
          <div className="h-5 w-5 rounded-full bg-slate-500" />
          <div className="h-1.5 w-10 rounded-full bg-white/80" />
          <div className="h-1 w-7 rounded-full bg-slate-400" />
          <div className="pt-2 space-y-1">
            <div className="h-1 w-full rounded-full bg-slate-600" />
            <div className="h-1 w-4/5 rounded-full bg-slate-600" />
            <div className="h-1 w-3/5 rounded-full bg-slate-600" />
          </div>
        </div>
        <div className="p-2.5 space-y-2">
          <div className="h-1.5 w-12 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="space-y-1">
            <div className="h-1 w-full rounded-full bg-slate-200" />
            <div className="h-1 w-11/12 rounded-full bg-slate-200" />
            <div className="h-1 w-4/5 rounded-full bg-slate-200" />
          </div>
          <div className="pt-1 h-1.5 w-14 rounded-full bg-slate-700" />
          <div className="space-y-1">
            <div className="h-1 w-full rounded-full bg-slate-200" />
            <div className="h-1 w-5/6 rounded-full bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (template === 'academic') {
    return (
      <div className="h-full w-full overflow-hidden rounded border border-slate-200 bg-white p-3 space-y-2.5">
        <div className="flex flex-col items-center space-y-1 border-b border-slate-300 pb-2">
          <div className="h-2 w-16 rounded-full bg-slate-800" />
          <div className="h-1 w-12 rounded-full bg-slate-400" />
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-10 rounded-full bg-slate-700" />
          <div className="h-1 w-full rounded-full bg-slate-200" />
          <div className="h-1 w-11/12 rounded-full bg-slate-200" />
          <div className="h-1 w-5/6 rounded-full bg-slate-200" />
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-12 rounded-full bg-slate-700" />
          <div className="h-1 w-full rounded-full bg-slate-200" />
          <div className="h-1 w-4/5 rounded-full bg-slate-200" />
        </div>
      </div>
    );
  }

  if (template === 'modern') {
    return (
      <div className="h-full w-full overflow-hidden rounded border border-slate-200 bg-white p-3 space-y-2.5">
        <div className="flex items-center gap-2 border-b pb-2" style={{ borderColor: accentColor }}>
          <div
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${accentColor}22` }}
          >
            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
          </div>
          <div className="space-y-1 flex-1">
            <div className="h-2 w-16 rounded-full bg-slate-800" />
            <div className="h-1 w-11 rounded-full" style={{ backgroundColor: accentColor }} />
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-11 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="h-1 w-full rounded-full bg-slate-200" />
          <div className="h-1 w-10/12 rounded-full bg-slate-200" />
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-12 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="h-1 w-full rounded-full bg-slate-200" />
          <div className="h-1 w-9/12 rounded-full bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-hidden rounded border border-slate-200 bg-white p-3 space-y-2.5">
      <div className="space-y-1 border-b border-slate-200 pb-2">
        <div className="h-2 w-16 rounded-full bg-slate-800" />
        <div className="h-1 w-12 rounded-full bg-slate-400" />
      </div>
      <div className="space-y-1">
        <div className="h-1.5 w-10 rounded-full bg-slate-600" />
        <div className="h-1 w-full rounded-full bg-slate-200" />
        <div className="h-1 w-11/12 rounded-full bg-slate-200" />
      </div>
      <div className="space-y-1">
        <div className="h-1.5 w-12 rounded-full bg-slate-600" />
        <div className="h-1 w-full rounded-full bg-slate-200" />
        <div className="h-1 w-5/6 rounded-full bg-slate-200" />
      </div>
    </div>
  );
}
