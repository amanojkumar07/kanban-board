import { ArrowUpDown, Filter, RotateCcw, Search } from 'lucide-react';
import type { SortOption, TaskPriority } from '../../types/task';
import type { User } from '../../types/user';
import { Button } from '../common/Button';

export interface BoardFiltersProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  priorityFilter: TaskPriority | 'all';
  onPriorityChange: (p: TaskPriority | 'all') => void;
  assigneeFilter: string | 'all';
  onAssigneeChange: (a: string | 'all') => void;
  sortOption: SortOption;
  onSortChange: (s: SortOption) => void;
  users: User[];
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function BoardFilters({
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  assigneeFilter,
  onAssigneeChange,
  sortOption,
  onSortChange,
  users,
  onClearFilters,
  hasActiveFilters,
}: BoardFiltersProps) {
  return (
    <div
      role="region"
      aria-label="Board filters and sorting"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5"
    >
      <div className="flex flex-wrap items-center gap-2.5 flex-1">
        {/* Inline search (visible on all screens, especially mobile where header search hides) */}
        <div className="relative flex-1 min-w-[180px] sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by title, ID, label..."
            aria-label="Filter tasks"
            className="w-full h-8 pl-8 pr-3 rounded-lg text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value as TaskPriority | 'all')}
            className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Assignee Filter */}
        <select
          aria-label="Filter by assignee"
          value={assigneeFilter}
          onChange={(e) => onAssigneeChange(e.target.value)}
          className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <option value="all">All Assignees</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
          <option value="unassigned">Unassigned</option>
        </select>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Sort */}
        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <select
            aria-label="Sort tasks"
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="manual">Manual Order</option>
            <option value="priority-desc">Priority: High → Low</option>
            <option value="priority-asc">Priority: Low → High</option>
            <option value="dueDate-asc">Due Date: Earliest</option>
            <option value="dueDate-desc">Due Date: Latest</option>
          </select>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            aria-label="Clear all filters"
          >
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
