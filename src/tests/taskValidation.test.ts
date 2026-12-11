import { describe, expect, it } from 'vitest';
import { websiteRedesignTasks } from '../data/mockTasks';
import type { TaskFormData } from '../types/task';
import { generateNextTaskId, validateTaskData } from '../utils/taskValidation';

const validForm: TaskFormData = {
  id: 'WEB-999',
  title: 'Implement accessible toast region',
  description: 'Add polite ARIA live region for task status notifications.',
  columnId: 'todo',
  priority: 'High',
  assigneeId: 'usr-1',
  dueDate: '2026-12-20',
  labels: ['Accessibility', 'UI'],
  progress: 20,
};

describe('taskValidation', () => {
  it('accepts valid task data', () => {
    const result = validateTaskData(validForm, websiteRedesignTasks, {
      validColumnIds: ['backlog', 'todo', 'in-progress', 'done'],
    });
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('rejects missing required fields and short title/description', () => {
    const result = validateTaskData(
      {
        ...validForm,
        id: '',
        title: 'Hi',
        description: 'Short',
        dueDate: '',
      },
      websiteRedesignTasks,
    );
    expect(result.isValid).toBe(false);
    expect(result.errors.id).toBeDefined();
    expect(result.errors.title).toBeDefined();
    expect(result.errors.description).toBeDefined();
    expect(result.errors.dueDate).toBeDefined();
  });

  it('prevents duplicate task IDs when creating', () => {
    const result = validateTaskData(
      { ...validForm, id: 'WEB-101' },
      websiteRedesignTasks,
    );
    expect(result.isValid).toBe(false);
    expect(result.errors.id).toContain('already exists');
  });

  it('allows keeping the same task ID when editing that task', () => {
    const result = validateTaskData(
      { ...validForm, id: 'WEB-101' },
      websiteRedesignTasks,
      { editingTaskId: 'WEB-101' },
    );
    expect(result.isValid).toBe(true);
  });

  it('rejects out-of-range progress values', () => {
    const result = validateTaskData(
      { ...validForm, progress: 150 },
      websiteRedesignTasks,
    );
    expect(result.isValid).toBe(false);
    expect(result.errors.progress).toBeDefined();
  });

  it('generates a unique next task ID for a given prefix', () => {
    const nextId = generateNextTaskId('WEB', websiteRedesignTasks);
    expect(nextId).toBe('WEB-115');
    expect(websiteRedesignTasks.some((t) => t.id === nextId)).toBe(false);
  });
});
