import { useState, type FormEvent } from 'react';
import type { KanbanColumn } from '../../types/board';
import type { Task, TaskFormData, TaskPriority } from '../../types/task';
import type { User } from '../../types/user';
import {
  generateNextTaskId,
  validateTaskData,
  type TaskValidationErrors,
} from '../../utils/taskValidation';
import { Button } from '../common/Button';
import { Input, Textarea } from '../common/Input';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';

export interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  columns: KanbanColumn[];
  users: User[];
  existingTasks: Task[];
  initialColumnId?: string;
  editingTask?: Task | null;
  taskIdPrefix?: string;
  onSubmit: (data: TaskFormData, editingTaskId?: string) => void;
}

export function TaskModal({
  isOpen,
  onClose,
  columns,
  users,
  existingTasks,
  initialColumnId,
  editingTask,
  taskIdPrefix = 'WEB',
  onSubmit,
}: TaskModalProps) {
  const isEditing = Boolean(editingTask);

  const [formData, setFormData] = useState<TaskFormData>(() => {
    if (editingTask) {
      return {
        id: editingTask.id,
        title: editingTask.title,
        description: editingTask.description,
        columnId: editingTask.columnId,
        priority: editingTask.priority,
        assigneeId: editingTask.assigneeId,
        dueDate: editingTask.dueDate,
        labels: editingTask.labels,
        progress: editingTask.progress ?? 0,
      };
    }
    const defaultCol = initialColumnId ?? columns[0]?.id ?? 'todo';
    return {
      id: generateNextTaskId(taskIdPrefix, existingTasks),
      title: '',
      description: '',
      columnId: defaultCol,
      priority: 'Medium',
      assigneeId: users[0]?.id ?? '',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      labels: [],
      progress: defaultCol === 'done' ? 100 : 0,
    };
  });

  const [labelsInput, setLabelsInput] = useState(() =>
    editingTask ? editingTask.labels.join(', ') : '',
  );
  const [errors, setErrors] = useState<TaskValidationErrors>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const parsedLabels = labelsInput
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);

    const payload: TaskFormData = {
      ...formData,
      id: formData.id.trim().toUpperCase(),
      title: formData.title.trim(),
      description: formData.description.trim(),
      labels: parsedLabels,
    };

    const result = validateTaskData(payload, existingTasks, {
      editingTaskId: editingTask?.id,
      validColumnIds: columns.map((c) => c.id),
    });

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    onSubmit(payload, editingTask?.id);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Task ${editingTask?.id}` : 'Create New Task'}
      subtitle={
        isEditing
          ? 'Update task details, priority, assignment, or progress.'
          : 'Add a new task card to the Kanban board.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="task-id"
            name="id"
            label="Task ID"
            value={formData.id}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, id: e.target.value.toUpperCase() }));
              if (errors.id) setErrors((prev) => ({ ...prev, id: undefined }));
            }}
            placeholder="e.g. WEB-115"
            required
            error={errors.id}
            hint="Format: PREFIX-123"
          />

          <Select
            id="task-column"
            name="columnId"
            label="Column"
            value={formData.columnId}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, columnId: e.target.value }))
            }
            options={columns.map((c) => ({ value: c.id, label: c.title }))}
            required
            error={errors.columnId}
          />
        </div>

        <Input
          id="task-title"
          name="title"
          label="Task Title"
          value={formData.title}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, title: e.target.value }));
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          placeholder="Concise, actionable task summary"
          required
          error={errors.title}
        />

        <Textarea
          id="task-description"
          name="description"
          label="Short Description"
          rows={3}
          value={formData.description}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, description: e.target.value }));
            if (errors.description)
              setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          placeholder="Describe scope, acceptance criteria, or technical notes..."
          required
          error={errors.description}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Select
            id="task-priority"
            name="priority"
            label="Priority"
            value={formData.priority}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                priority: e.target.value as TaskPriority,
              }))
            }
            options={[
              { value: 'Low', label: 'Low' },
              { value: 'Medium', label: 'Medium' },
              { value: 'High', label: 'High' },
              { value: 'Critical', label: 'Critical' },
            ]}
            required
            error={errors.priority}
          />

          <Select
            id="task-assignee"
            name="assigneeId"
            label="Assignee"
            value={formData.assigneeId}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, assigneeId: e.target.value }))
            }
            options={[
              { value: '', label: 'Unassigned' },
              ...users.map((u) => ({ value: u.id, label: u.name })),
            ]}
          />

          <Input
            id="task-due-date"
            name="dueDate"
            type="date"
            label="Due Date"
            value={formData.dueDate}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, dueDate: e.target.value }));
              if (errors.dueDate)
                setErrors((prev) => ({ ...prev, dueDate: undefined }));
            }}
            required
            error={errors.dueDate}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="task-labels"
            name="labels"
            label="Labels (comma-separated)"
            value={labelsInput}
            onChange={(e) => setLabelsInput(e.target.value)}
            placeholder="Frontend, Accessibility, QA"
          />

          <Input
            id="task-progress"
            name="progress"
            type="number"
            min={0}
            max={100}
            label="Progress (%)"
            value={formData.progress ?? 0}
            onChange={(e) => {
              const val = Number(e.target.value);
              setFormData((prev) => ({ ...prev, progress: val }));
              if (errors.progress)
                setErrors((prev) => ({ ...prev, progress: undefined }));
            }}
            error={errors.progress}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
