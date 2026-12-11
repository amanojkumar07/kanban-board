import type { Task } from './task';
import type { User } from './user';

export interface KanbanColumn {
  /** Unique column identifier */
  id: string;
  /** Display title */
  title: string;
  /** Optional subtitle or description */
  description?: string;
  /** Optional accent dot color class */
  accentColor?: string;
}

export interface BoardDataset {
  id: string;
  name: string;
  description: string;
  taskIdPrefix: string;
  columns: KanbanColumn[];
  tasks: Task[];
  users: User[];
}

export interface KanbanBoardProps {
  /** Column definitions rendered left-to-right */
  columns: KanbanColumn[];
  /** Array of tasks to display across columns */
  tasks: Task[];
  /** Available team members for assignment and filtering */
  users: User[];
  /** Displays skeleton loaders when true */
  initialLoading?: boolean;
  /** Displays an error banner/state when non-empty */
  error?: string | null;
  /** Called when a task is moved via drag-and-drop or keyboard menu */
  onTaskMove: (taskId: string, targetColumnId: string, newIndex?: number) => void;
  /** Called when a new task is created */
  onTaskCreate: (task: Task) => void;
  /** Called when an existing task is updated */
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  /** Called when a task is deleted */
  onTaskDelete: (taskId: string) => void;
  /** Called when the user clicks Retry in the error state */
  onRetry?: () => void;
  /** Optional board title displayed in board info */
  boardName?: string;
  /** Optional board description */
  boardDescription?: string;
  /** Prefix used when generating new task IDs (e.g. "WEB") */
  taskIdPrefix?: string;
  /** Optional external search query (from top header) */
  externalSearchQuery?: string;
  /** Optional external search change handler */
  onExternalSearchChange?: (query: string) => void;
  /** Optional trigger to open Create Task modal from outside (e.g. header Add Task button) */
  createModalRequestKey?: number;
}
