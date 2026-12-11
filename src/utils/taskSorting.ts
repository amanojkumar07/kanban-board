import type { SortOption, Task, TaskPriority } from '../types/task';

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export interface TaskFilterCriteria {
  searchQuery?: string;
  priority?: TaskPriority | 'all';
  assigneeId?: string | 'all';
}

/**
 * Filters tasks by search query (title, description, ID, labels), priority, and assignee.
 */
export function filterTasks(tasks: Task[], criteria: TaskFilterCriteria): Task[] {
  const query = criteria.searchQuery?.trim().toLowerCase() ?? '';
  const priorityFilter = criteria.priority ?? 'all';
  const assigneeFilter = criteria.assigneeId ?? 'all';

  return tasks.filter((task) => {
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
      return false;
    }

    if (assigneeFilter !== 'all') {
      if (assigneeFilter === 'unassigned') {
        if (task.assigneeId !== '') return false;
      } else if (task.assigneeId !== assigneeFilter) {
        return false;
      }
    }

    if (query) {
      const haystack = [
        task.id,
        task.title,
        task.description,
        ...task.labels,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Sorts tasks by manual order, due date, or priority.
 */
export function sortTasks(tasks: Task[], sortOption: SortOption): Task[] {
  const copy = [...tasks];

  switch (sortOption) {
    case 'dueDate-asc':
      return copy.sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.order - b.order);
    case 'dueDate-desc':
      return copy.sort((a, b) => b.dueDate.localeCompare(a.dueDate) || a.order - b.order);
    case 'priority-desc':
      return copy.sort(
        (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || a.order - b.order,
      );
    case 'priority-asc':
      return copy.sort(
        (a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] || a.order - b.order,
      );
    case 'manual':
    default:
      return copy.sort((a, b) => a.order - b.order);
  }
}

/**
 * Formats an ISO YYYY-MM-DD date string into a concise human-readable label (e.g., "Dec 14").
 */
export function formatDueDate(dateStr: string): string {
  if (!dateStr) return 'No date';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Returns true if the task due date is in the past and the task is not in the "done" column.
 */
export function isTaskOverdue(dateStr: string, columnId: string): boolean {
  if (!dateStr || columnId === 'done') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dateStr}T00:00:00`);
  return !Number.isNaN(due.getTime()) && due < today;
}
