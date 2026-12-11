import type { Task, TaskFormData, TaskPriority } from '../types/task';

export type TaskValidationErrors = Partial<Record<keyof TaskFormData, string>>;

export interface TaskValidationResult {
  isValid: boolean;
  errors: TaskValidationErrors;
}

const VALID_PRIORITIES: readonly TaskPriority[] = ['Low', 'Medium', 'High', 'Critical'];
const TASK_ID_PATTERN = /^[A-Z][A-Z0-9]{1,7}-\d{1,6}$/;

/**
 * Validates task form input and prevents duplicate IDs or malformed data.
 */
export function validateTaskData(
  data: TaskFormData,
  existingTasks: Task[],
  options: { editingTaskId?: string; validColumnIds?: string[] } = {},
): TaskValidationResult {
  const errors: TaskValidationErrors = {};
  const trimmedId = data.id.trim().toUpperCase();
  const trimmedTitle = data.title.trim();
  const trimmedDescription = data.description.trim();

  if (!trimmedId) {
    errors.id = 'Task ID is required.';
  } else if (!TASK_ID_PATTERN.test(trimmedId)) {
    errors.id = 'Use format PREFIX-123 (e.g., WEB-115).';
  } else {
    const duplicate = existingTasks.some(
      (t) =>
        t.id.toUpperCase() === trimmedId &&
        (!options.editingTaskId || t.id.toUpperCase() !== options.editingTaskId.toUpperCase()),
    );
    if (duplicate) {
      errors.id = `Task ID "${trimmedId}" already exists.`;
    }
  }

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (!trimmedDescription) {
    errors.description = 'Short description is required.';
  } else if (trimmedDescription.length < 8) {
    errors.description = 'Description must be at least 8 characters.';
  }

  if (!data.columnId) {
    errors.columnId = 'Column is required.';
  } else if (
    options.validColumnIds &&
    options.validColumnIds.length > 0 &&
    !options.validColumnIds.includes(data.columnId)
  ) {
    errors.columnId = 'Selected column is invalid.';
  }

  if (!VALID_PRIORITIES.includes(data.priority)) {
    errors.priority = 'Select a valid priority.';
  }

  if (!data.dueDate) {
    errors.dueDate = 'Due date is required.';
  } else {
    const parsed = new Date(`${data.dueDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      errors.dueDate = 'Enter a valid due date.';
    }
  }

  if (data.progress !== undefined) {
    if (Number.isNaN(data.progress) || data.progress < 0 || data.progress > 100) {
      errors.progress = 'Progress must be between 0 and 100.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Generates the next unique task ID for a given prefix (e.g., WEB-115).
 */
export function generateNextTaskId(prefix: string, existingTasks: Task[]): string {
  const cleanPrefix = prefix.replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'TASK';
  const regex = new RegExp(`^${cleanPrefix}-(\\d+)$`, 'i');
  let maxNum = 100;

  for (const task of existingTasks) {
    const match = task.id.match(regex);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNum) {
        maxNum = num;
      }
    }
  }

  let candidate = `${cleanPrefix}-${maxNum + 1}`;
  const existingSet = new Set(existingTasks.map((t) => t.id.toUpperCase()));
  while (existingSet.has(candidate.toUpperCase())) {
    maxNum += 1;
    candidate = `${cleanPrefix}-${maxNum + 1}`;
  }

  return candidate;
}
