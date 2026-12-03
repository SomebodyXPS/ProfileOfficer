import { BrandMark } from './Logo';

export function Preloader() {
  return (
    <div
      className="ui-page flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4"
      role="status"
      aria-label="Loading workspace"
    >
      <div className="flex flex-col items-center gap-4 animate-page-enter">
        <BrandMark size="lg" iconOnly />
        <div className="h-1 w-28 overflow-hidden rounded-full bg-slate-200/80">
          <div className="h-full w-1/2 rounded-full bg-[#1A64FF] animate-loader-sweep" />
        </div>
      </div>
    </div>
  );
}
