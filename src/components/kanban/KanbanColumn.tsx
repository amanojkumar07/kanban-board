import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import type { KanbanColumn as KanbanColumnType } from '../../types/board';
import type { Task } from '../../types/task';
import type { User } from '../../types/user';
import { EmptyState } from '../common/EmptyState';
import { TaskCard } from './TaskCard';

export interface KanbanColumnProps {
  column: KanbanColumnType;
  tasks: Task[];
  allColumns: KanbanColumnType[];
  usersById: Record<string, User>;
  onAddTask: (columnId: string) => void;
  onViewTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onMoveTask: (taskId: string, targetColumnId: string) => void;
}

export function KanbanColumn({
  column,
  tasks,
  allColumns,
  usersById,
  onAddTask,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onMoveTask,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  });

  const taskIds = tasks.map((t) => t.id);

  return (
    <section
      ref={setNodeRef}
      data-testid={`kanban-column-${column.id}`}
      aria-label={`${column.title} column, ${tasks.length} tasks`}
      className={`flex flex-col w-76 sm:w-80 shrink-0 rounded-2xl border transition-colors duration-150 max-h-[calc(100vh-19rem)] min-h-[26rem] ${
        isOver
          ? 'bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-500 ring-2 ring-indigo-500/25'
          : 'bg-slate-100/80 dark:bg-slate-900/70 border-slate-200/80 dark:border-slate-800'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-slate-200/60 dark:border-slate-800/80">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${column.accentColor ?? 'bg-indigo-500'}`}
          />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
            {column.title}
          </h3>
          <span
            data-testid={`column-count-${column.id}`}
            className="inline-flex items-center justify-center min-w-[1.375rem] h-5 px-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700"
          >
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(column.id)}
          aria-label={`Add task to ${column.title}`}
          title={`Add task to ${column.title}`}
          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Column Body / Droppable Task List */}
      <div className="flex-1 p-2.5 space-y-2.5 overflow-y-auto custom-scrollbar">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <EmptyState
              compact
              title={`No tasks in ${column.title}`}
              description="Drag a card here or create a new task."
              actionLabel="Add Task"
              onAction={() => onAddTask(column.id)}
            />
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                assignee={usersById[task.assigneeId]}
                columns={allColumns}
                onView={onViewTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onMove={onMoveTask}
              />
            ))
          )}
        </SortableContext>
      </div>
    </section>
  );
}
