import { ArrowRight, Calendar, CheckCircle2, Kanban, Layers, ShieldCheck } from 'lucide-react';
import type { Task } from '../../types/task';
import type { User } from '../../types/user';
import { formatDueDate } from '../../utils/taskSorting';
import { Button } from '../common/Button';
import type { NavSection } from './Sidebar';

export interface PlaceholderSectionViewProps {
  section: Exclude<NavSection, 'kanban'>;
  boardName: string;
  tasks: Task[];
  users: User[];
  onGoToBoard: () => void;
  onResetBoard: () => void;
}

export function PlaceholderSectionView({
  section,
  boardName,
  tasks,
  users,
  onGoToBoard,
  onResetBoard,
}: PlaceholderSectionViewProps) {
  const completed = tasks.filter((t) => t.columnId === 'done').length;
  const criticalCount = tasks.filter((t) => t.priority === 'Critical').length;
  const myTasks = tasks.filter((t) => t.assigneeId === 'usr-1');

  const meta: Record<
    Exclude<NavSection, 'kanban'>,
    { title: string; description: string }
  > = {
    overview: {
      title: 'Workspace Overview',
      description: `High-level summary of ${boardName} velocity, team capacity, and active deliverables.`,
    },
    'my-tasks': {
      title: 'My Assigned Tasks',
      description: 'Tasks currently assigned to Elena Rostova across the active board.',
    },
    calendar: {
      title: 'Upcoming Deadlines',
      description: `Chronological schedule of due dates for ${boardName}.`,
    },
    reports: {
      title: 'Sprint & Priority Reports',
      description: 'Distribution of tasks by priority level and completion status.',
    },
    settings: {
      title: 'Workspace Settings',
      description: 'Manage local board persistence and workspace preferences.',
    },
  };

  const info = meta[section];

  return (
    <div className="max-w-4xl space-y-5">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{info.title}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {info.description}
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={onGoToBoard}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Open Kanban Board
        </Button>
      </div>

      {section === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
            <Layers className="w-5 h-5 text-indigo-500 mb-2" />
            <p className="text-xs text-slate-500">Total Board Tasks</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{tasks.length}</p>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 mb-2" />
            <p className="text-xs text-slate-500">Completed</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{completed}</p>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
            <ShieldCheck className="w-5 h-5 text-rose-500 mb-2" />
            <p className="text-xs text-slate-500">Critical Priority</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{criticalCount}</p>
          </div>
        </div>
      )}

      {section === 'my-tasks' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {myTasks.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No tasks assigned to Elena Rostova on this board.</p>
          ) : (
            myTasks.map((t) => (
              <div key={t.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mr-2">
                    {t.id}
                  </span>
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {t.title}
                  </span>
                </div>
                <span className="text-xs text-slate-500">{formatDueDate(t.dueDate)}</span>
              </div>
            ))
          )}
        </div>
      )}

      {section === 'calendar' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {[...tasks]
            .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
            .slice(0, 6)
            .map((t) => (
              <div key={t.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{t.title}</p>
                    <p className="text-xs text-slate-500">{t.id} · {t.priority}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {formatDueDate(t.dueDate)}
                </span>
              </div>
            ))}
        </div>
      )}

      {section === 'reports' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          {(['Critical', 'High', 'Medium', 'Low'] as const).map((prio) => {
            const count = tasks.filter((t) => t.priority === prio).length;
            const pct = tasks.length > 0 ? Math.round((count / tasks.length) * 100) : 0;
            return (
              <div key={prio} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>{prio}</span>
                  <span>{count} tasks ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          <p className="pt-2 text-xs text-slate-500">
            Active team members: {users.length}
          </p>
        </div>
      )}

      {section === 'settings' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Kanban className="w-4 h-4 text-indigo-500" />
              Reset Sample Board Data
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Restore the default synthetic tasks for {boardName} in localStorage.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={onResetBoard}>
            Reset Data
          </Button>
        </div>
      )}
    </div>
  );
}
