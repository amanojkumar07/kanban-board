import {
  Calendar,
  MessageSquare,
  Paperclip,
  Pencil,
  Tag,
  Trash2,
} from 'lucide-react';
import type { KanbanColumn } from '../../types/board';
import type { Task, TaskPriority } from '../../types/task';
import type { User } from '../../types/user';
import { formatDueDate, isTaskOverdue } from '../../utils/taskSorting';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export interface TaskDetailsProps {
  task: Task | null;
  columns: KanbanColumn[];
  users: User[];
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onQuickUpdate: (taskId: string, updates: Partial<Task>) => void;
  onMove: (taskId: string, targetColumnId: string) => void;
}

export function TaskDetails({
  task,
  columns,
  users,
  onClose,
  onEdit,
  onDelete,
  onQuickUpdate,
  onMove,
}: TaskDetailsProps) {
  if (!task) return null;

  const overdue = isTaskOverdue(task.dueDate, task.columnId);

  return (
    <Modal
      isOpen={Boolean(task)}
      onClose={onClose}
      title={`${task.id} — ${task.title}`}
      subtitle={`Created ${new Date(task.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })}`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        {/* Description */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Description
          </h4>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800">
            {task.description}
          </p>
        </div>

        {/* Inline Quick Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="detail-column"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1"
            >
              Column / Status
            </label>
            <select
              id="detail-column"
              value={task.columnId}
              onChange={(e) => onMove(task.id, e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              {columns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="detail-priority"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1"
            >
              Priority
            </label>
            <select
              id="detail-priority"
              value={task.priority}
              onChange={(e) =>
                onQuickUpdate(task.id, { priority: e.target.value as TaskPriority })
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="detail-assignee"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1"
            >
              Assignee
            </label>
            <select
              id="detail-assignee"
              value={task.assigneeId}
              onChange={(e) => onQuickUpdate(task.id, { assigneeId: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="detail-due-date"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1"
            >
              Due Date
            </label>
            <input
              id="detail-due-date"
              type="date"
              value={task.dueDate}
              onChange={(e) => onQuickUpdate(task.id, { dueDate: e.target.value })}
              className={`w-full rounded-lg border px-3 py-2 text-sm bg-white dark:bg-slate-900 ${
                overdue
                  ? 'border-rose-400 text-rose-600 dark:text-rose-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
              }`}
            />
          </div>
        </div>

        {/* Labels & Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Tag className="w-3.5 h-3.5 text-slate-400" />
            {task.labels.length > 0 ? (
              task.labels.map((label) => (
                <span
                  key={label}
                  className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {label}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">No labels</span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatDueDate(task.dueDate)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" />
              {task.commentCount}
            </span>
            <span className="inline-flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5" />
              {task.attachmentCount}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            onClick={() => {
              onClose();
              onDelete(task);
            }}
          >
            Delete Task
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Pencil className="w-3.5 h-3.5" />}
              onClick={() => {
                onClose();
                onEdit(task);
              }}
            >
              Edit Full Details
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
