import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Calendar,
  GripVertical,
  MessageSquare,
  Paperclip,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { KanbanColumn } from '../../types/board';
import type { Task, TaskPriority } from '../../types/task';
import type { User } from '../../types/user';
import { formatDueDate, isTaskOverdue } from '../../utils/taskSorting';
import { MoveTaskMenu } from './MoveTaskMenu';

export interface TaskCardProps {
  task: Task;
  assignee?: User;
  columns: KanbanColumn[];
  onView: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (taskId: string, targetColumnId: string) => void;
  isOverlay?: boolean;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  Critical:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900',
  High:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900',
  Medium:
    'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-900',
  Low:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export function TaskCard({
  task,
  assignee,
  columns,
  onView,
  onEdit,
  onDelete,
  onMove,
  isOverlay = false,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
    disabled: isOverlay,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const overdue = isTaskOverdue(task.dueDate, task.columnId);

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      data-testid={`task-card-${task.id}`}
      aria-label={`Task ${task.id}: ${task.title}`}
      className={`group relative rounded-xl bg-white dark:bg-slate-900 border transition-all duration-150 p-3.5 shadow-2xs ${
        isDragging
          ? 'opacity-40 border-indigo-400 dark:border-indigo-500 ring-2 ring-indigo-500/30'
          : isOverlay
            ? 'border-indigo-500 shadow-xl ring-2 ring-indigo-500/20 rotate-1 cursor-grabbing'
            : 'border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700/80 hover:shadow-md'
      }`}
    >
      {/* Top Row: Drag handle + ID + Priority + Quick Actions */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            {...(isOverlay ? {} : attributes)}
            {...(isOverlay ? {} : listeners)}
            aria-label={`Drag task ${task.id}`}
            title="Drag to reorder or move (Space/Enter + Arrows for keyboard)"
            className="p-1 -ml-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 cursor-grab active:cursor-grabbing touch-none"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>

          <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {task.id}
          </span>

          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${PRIORITY_STYLES[task.priority]}`}
          >
            {task.priority}
          </span>
        </div>

        {/* Edit & Delete buttons */}
        <div className="flex items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            aria-label={`Edit task ${task.id}`}
            title="Edit task"
            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:text-indigo-400 dark:hover:bg-indigo-950/60 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task);
            }}
            aria-label={`Delete task ${task.id}`}
            title="Delete task"
            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/60 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Title & Description (click to view details) */}
      <button
        type="button"
        onClick={() => onView(task)}
        className="w-full text-left block focus:outline-none group/title cursor-pointer"
      >
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover/title:text-indigo-600 dark:group-hover/title:text-indigo-400 transition-colors line-clamp-2">
          {task.title}
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      </button>

      {/* Labels */}
      {task.labels.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {task.labels.slice(0, 3).map((label) => (
            <span
              key={label}
              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {label}
            </span>
          ))}
          {task.labels.length > 3 && (
            <span className="px-1.5 py-0.5 rounded-md text-[11px] font-medium text-slate-400">
              +{task.labels.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Optional Progress Indicator */}
      {task.progress !== undefined && (
        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400 dark:text-slate-500 font-medium">Progress</span>
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              {task.progress}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                task.progress === 100
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer: Assignee, Due Date, Counts, Move Task Control */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {assignee ? (
            <div
              title={assignee.name}
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${assignee.avatarColor}`}
            >
              {assignee.initials}
            </div>
          ) : (
            <div
              title="Unassigned"
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400 shrink-0"
            >
              ?
            </div>
          )}

          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium truncate ${
              overdue
                ? 'text-rose-600 dark:text-rose-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
            title={overdue ? `Overdue (${task.dueDate})` : `Due ${task.dueDate}`}
          >
            <Calendar className="w-3 h-3 shrink-0" />
            {formatDueDate(task.dueDate)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="inline-flex items-center gap-0.5 text-[11px] text-slate-400 dark:text-slate-500"
            title={`${task.commentCount} comments`}
          >
            <MessageSquare className="w-3 h-3" />
            {task.commentCount}
          </span>
          <span
            className="inline-flex items-center gap-0.5 text-[11px] text-slate-400 dark:text-slate-500"
            title={`${task.attachmentCount} attachments`}
          >
            <Paperclip className="w-3 h-3" />
            {task.attachmentCount}
          </span>

          <MoveTaskMenu
            taskId={task.id}
            taskTitle={task.title}
            currentColumnId={task.columnId}
            columns={columns}
            onMove={(targetColumnId) => onMove(task.id, targetColumnId)}
          />
        </div>
      </div>
    </article>
  );
}
