export interface LoadingStateProps {
  columnCount?: number;
}

export function LoadingState({ columnCount = 4 }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-label="Loading Kanban board"
      className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar"
    >
      {Array.from({ length: columnCount }).map((_, colIdx) => (
        <div
          key={colIdx}
          className="w-76 sm:w-80 shrink-0 rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-3 space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between px-1 py-1">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <div className="h-4 w-24 rounded bg-slate-300 dark:bg-slate-700" />
            </div>
            <div className="h-5 w-7 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>

          {[0, 1, 2].map((cardIdx) => (
            <div
              key={cardIdx}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="space-y-1.5">
                <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
