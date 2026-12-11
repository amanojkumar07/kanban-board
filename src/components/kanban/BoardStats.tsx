import { CheckCircle2, Clock, Layers, TrendingUp } from 'lucide-react';
import type { Task } from '../../types/task';
import type { User } from '../../types/user';

export interface BoardStatsProps {
  boardName: string;
  boardDescription?: string;
  tasks: Task[];
  users: User[];
}

export function BoardStats({
  boardName,
  boardDescription,
  tasks,
  users,
}: BoardStatsProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.columnId === 'done').length;
  const activeTasks = totalTasks - completedTasks;
  const progressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <section
      aria-label="Board summary and statistics"
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-2xs"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Board Title & Description */}
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {boardName}
            </h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900">
              {progressPercent}% Complete
            </span>
          </div>
          {boardDescription && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {boardDescription}
            </p>
          )}
        </div>

        {/* Team Member Avatars */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Team ({users.length})
          </span>
          <div className="flex -space-x-2" aria-label="Board team members">
            {users.slice(0, 6).map((user) => (
              <div
                key={user.id}
                title={`${user.name} — ${user.role}`}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ring-2 ring-white dark:ring-slate-900 ${user.avatarColor}`}
              >
                {user.initials}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Metrics & Progress Bar */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-center">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Total Tasks
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-white" data-testid="stat-total">
              {totalTasks}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Active
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-white" data-testid="stat-active">
              {activeTasks}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Completed
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-white" data-testid="stat-completed">
              {completedTasks}
            </p>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
              Progress
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {progressPercent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Board completion progress"
            className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
