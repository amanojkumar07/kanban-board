import { ArrowRightLeft, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { KanbanColumn } from '../../types/board';

export interface MoveTaskMenuProps {
  taskId: string;
  taskTitle: string;
  currentColumnId: string;
  columns: KanbanColumn[];
  onMove: (targetColumnId: string) => void;
}

export function MoveTaskMenu({
  taskId,
  taskTitle,
  currentColumnId,
  columns,
  onMove,
}: MoveTaskMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const firstButton = menuRef.current?.querySelector<HTMLButtonElement>('button[role="menuitem"]');
      firstButton?.focus();
    }
  }, [isOpen]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]') ?? [],
    );
    if (items.length === 0) return;

    const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = items[(currentIdx + 1) % items.length];
      next?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = items[(currentIdx - 1 + items.length) % items.length];
      prev?.focus();
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Move task ${taskId}: ${taskTitle}`}
        title="Move task to another column"
        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 dark:text-slate-300 dark:hover:text-indigo-300 dark:hover:bg-indigo-950/60 border border-slate-200/80 dark:border-slate-700/80 transition-colors cursor-pointer"
      >
        <ArrowRightLeft className="w-3 h-3" />
        <span>Move</span>
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Move ${taskId} to column`}
          onKeyDown={handleMenuKeyDown}
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 bottom-full mb-1.5 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-40"
        >
          <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Move to column
          </div>
          {columns.map((col) => {
            const isCurrent = col.id === currentColumnId;
            return (
              <button
                key={col.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  if (!isCurrent) {
                    onMove(col.id);
                  }
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-indigo-50/80 text-indigo-700 font-semibold dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${col.accentColor ?? 'bg-slate-400'}`}
                  />
                  {col.title}
                </span>
                {isCurrent && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
