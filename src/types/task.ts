export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type DefaultColumnId = 'backlog' | 'todo' | 'in-progress' | 'done';

export type SortOption =
  | 'manual'
  | 'dueDate-asc'
  | 'dueDate-desc'
  | 'priority-desc'
  | 'priority-asc';

export interface Task {
  /** Unique identifier (e.g. "WEB-101") */
  id: string;
  /** Concise task title */
  title: string;
  /** Short description of the task */
  description: string;
  /** ID of the column this task currently belongs to */
  columnId: string;
  /** Urgency/impact level */
  priority: TaskPriority;
  /** ID of assigned User, or empty string if unassigned */
  assigneeId: string;
  /** ISO date string YYYY-MM-DD */
  dueDate: string;
  /** Categorization tags */
  labels: string[];
  /** Number of comments */
  commentCount: number;
  /** Number of attachments */
  attachmentCount: number;
  /** Optional completion percentage (0-100) */
  progress?: number;
  /** Sort order within column */
  order: number;
  /** ISO timestamp of creation */
  createdAt: string;
}

export interface TaskFormData {
  id: string;
  title: string;
  description: string;
  columnId: string;
  priority: TaskPriority;
  assigneeId: string;
  dueDate: string;
  labels: string[];
  progress?: number;
}
