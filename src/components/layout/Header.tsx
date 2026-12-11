import { Bell, ChevronRight, Menu, Moon, Plus, Search, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Theme } from '../../hooks/useTheme';
import { Button } from '../common/Button';

export interface HeaderProps {
  boardTitle: string;
  sectionLabel: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onAddTask: () => void;
  showAddTask?: boolean;
}

const SAMPLE_NOTIFICATIONS = [
  {
    id: 'n1',
    text: 'Marcus Chen moved WEB-104 to In Progress',
    time: '12m ago',
  },
  {
    id: 'n2',
    text: 'Priya Nair added WCAG 2.2 checklist to WEB-105',
    time: '1h ago',
  },
  {
    id: 'n3',
    text: 'Elena Rostova completed WEB-102',
    time: '3h ago',
  },
];

export function Header({
  boardTitle,
  sectionLabel,
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onAddTask,
  showAddTask = true,
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Menu + Breadcrumbs & Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>TaskFlow</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span>{sectionLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
              {boardTitle}
            </span>
          </nav>
          <h1 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">
            {boardTitle}
          </h1>
        </div>
      </div>

      {/* Right: Search + Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search Input */}
        <div className="relative hidden md:block w-56 lg:w-64">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks, IDs, labels..."
            aria-label="Search tasks"
            className="w-full h-9 pl-9 pr-3 rounded-lg text-sm bg-slate-100/80 dark:bg-slate-800/80 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 transition-colors"
          />
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white dark:ring-slate-900" />
          </button>

          {notifOpen && (
            <div
              role="region"
              aria-label="Recent notifications"
              className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-2 z-50"
            >
              <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Activity Feed
                </span>
                <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                  3 unread
                </span>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {SAMPLE_NOTIFICATIONS.map((n) => (
                  <li
                    key={n.id}
                    className="px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <p className="text-xs text-slate-700 dark:text-slate-200">{n.text}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{n.time}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* User Avatar */}
        <div
          title="Elena Rostova"
          aria-label="Signed in as Elena Rostova"
          className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold shrink-0"
        >
          ER
        </div>

        {/* Add Task Button */}
        {showAddTask && (
          <Button
            variant="primary"
            size="sm"
            onClick={onAddTask}
            leftIcon={<Plus className="w-4 h-4" />}
            className="sm:h-9 sm:px-3.5 sm:text-sm"
          >
            <span className="hidden sm:inline">Add Task</span>
            <span className="sm:hidden">Add</span>
          </Button>
        )}
      </div>
    </header>
  );
}
