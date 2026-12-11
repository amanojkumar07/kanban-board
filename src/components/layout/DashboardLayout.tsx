import { useState, type ReactNode } from 'react';
import type { Theme } from '../../hooks/useTheme';
import { Header } from './Header';
import { Sidebar, type NavSection } from './Sidebar';

export interface DashboardLayoutProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  boardTitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onAddTask: () => void;
  children: ReactNode;
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Overview',
  'my-tasks': 'My Tasks',
  kanban: 'Kanban Board',
  calendar: 'Calendar',
  reports: 'Reports',
  settings: 'Settings',
};

export function DashboardLayout({
  activeSection,
  onSelectSection,
  boardTitle,
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  onAddTask,
  children,
}: DashboardLayoutProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          boardTitle={boardTitle}
          sectionLabel={SECTION_LABELS[activeSection]}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onOpenMobileMenu={() => setIsMobileOpen(true)}
          onAddTask={onAddTask}
          showAddTask={activeSection === 'kanban'}
        />

        <main className="flex-1 px-4 sm:px-6 py-5 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
