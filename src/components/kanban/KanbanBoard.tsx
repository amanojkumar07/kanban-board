import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useMemo, useState } from 'react';
import type { KanbanBoardProps } from '../../types/board';
import type { SortOption, Task, TaskFormData, TaskPriority } from '../../types/task';
import type { User } from '../../types/user';
import { filterTasks, sortTasks } from '../../utils/taskSorting';
import { Button } from '../common/Button';
import { EmptyState } from '../common/EmptyState';
import { ErrorState } from '../common/ErrorState';
import { LoadingState } from '../common/LoadingState';
import { Modal } from '../common/Modal';
import { BoardFilters } from './BoardFilters';
import { BoardStats } from './BoardStats';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { TaskDetails } from './TaskDetails';
import { TaskModal } from './TaskModal';

/**
 * Reusable, dataset-agnostic KanbanBoard component with drag-and-drop,
 * keyboard accessibility, filtering, sorting, and CRUD modals.
 */
export function KanbanBoard({
  columns,
  tasks,
  users,
  initialLoading = false,
  error = null,
  onTaskMove,
  onTaskCreate,
  onTaskUpdate,
  onTaskDelete,
  onRetry,
  boardName = 'Kanban Board',
  boardDescription,
  taskIdPrefix = 'TASK',
  externalSearchQuery,
  onExternalSearchChange,
  createModalRequestKey = 0,
}: KanbanBoardProps) {
  const [internalSearch, setInternalSearch] = useState('');
  const searchQuery =
    externalSearchQuery !== undefined ? externalSearchQuery : internalSearch;

  const handleSearchChange = (q: string) => {
    if (onExternalSearchChange) {
      onExternalSearchChange(q);
    } else {
      setInternalSearch(q);
    }
  };

  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortOption>('manual');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [modalInitialColumnId, setModalInitialColumnId] = useState<string | undefined>(
    undefined,
  );
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewingTaskId, setViewingTaskId] = useState<string | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  // Active dragged task for DragOverlay
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // Allow parent header "Add Task" button to open the modal
  const [prevCreateKey, setPrevCreateKey] = useState(createModalRequestKey);
  if (createModalRequestKey !== prevCreateKey) {
    setPrevCreateKey(createModalRequestKey);
    if (createModalRequestKey > 0) {
      setEditingTask(null);
      setModalInitialColumnId(columns[0]?.id ?? 'todo');
      setIsTaskModalOpen(true);
    }
  }

  const usersById = useMemo(() => {
    const map: Record<string, User> = {};
    for (const u of users) {
      map[u.id] = u;
    }
    return map;
  }, [users]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const filteredAndSortedTasks = useMemo(() => {
    const filtered = filterTasks(tasks, {
      searchQuery,
      priority: priorityFilter,
      assigneeId: assigneeFilter,
    });
    return sortTasks(filtered, sortOption);
  }, [tasks, searchQuery, priorityFilter, assigneeFilter, sortOption]);

  const tasksByColumn = useMemo(() => {
    const grouped: Record<string, Task[]> = {};
    for (const col of columns) {
      grouped[col.id] = [];
    }
    for (const task of filteredAndSortedTasks) {
      if (grouped[task.columnId]) {
        grouped[task.columnId].push(task);
      }
    }
    return grouped;
  }, [columns, filteredAndSortedTasks]);

  const activeTask = useMemo(
    () => (activeTaskId ? tasks.find((t) => t.id === activeTaskId) ?? null : null),
    [activeTaskId, tasks],
  );

  const viewingTask = useMemo(
    () => (viewingTaskId ? tasks.find((t) => t.id === viewingTaskId) ?? null : null),
    [viewingTaskId, tasks],
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    priorityFilter !== 'all' ||
    assigneeFilter !== 'all' ||
    sortOption !== 'manual';

  const handleClearFilters = () => {
    handleSearchChange('');
    setPriorityFilter('all');
    setAssigneeFilter('all');
    setSortOption('manual');
  };

  const handleOpenCreateModal = (columnId?: string) => {
    setEditingTask(null);
    setModalInitialColumnId(columnId ?? columns[0]?.id ?? 'todo');
    setIsTaskModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setModalInitialColumnId(task.columnId);
    setIsTaskModalOpen(true);
  };

  const handleTaskFormSubmit = (data: TaskFormData, editingId?: string) => {
    if (editingId) {
      onTaskUpdate(editingId, {
        id: data.id,
        title: data.title,
        description: data.description,
        columnId: data.columnId,
        priority: data.priority,
        assigneeId: data.assigneeId,
        dueDate: data.dueDate,
        labels: data.labels,
        progress: data.progress,
      });
    } else {
      const newTask: Task = {
        id: data.id,
        title: data.title,
        description: data.description,
        columnId: data.columnId,
        priority: data.priority,
        assigneeId: data.assigneeId,
        dueDate: data.dueDate,
        labels: data.labels,
        commentCount: 0,
        attachmentCount: 0,
        progress: data.progress ?? (data.columnId === 'done' ? 100 : 0),
        order: tasks.filter((t) => t.columnId === data.columnId).length,
        createdAt: new Date().toISOString(),
      };
      onTaskCreate(newTask);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const draggedTask = tasks.find((t) => t.id === activeId);
    if (!draggedTask) return;

    // Dropped directly on a column container
    const overColumn = columns.find((c) => c.id === overId);
    if (overColumn) {
      const targetColTasks = tasks.filter((t) => t.columnId === overColumn.id);
      onTaskMove(activeId, overColumn.id, targetColTasks.length);
      return;
    }

    // Dropped on another task card
    const overTask = tasks.find((t) => t.id === overId);
    if (overTask && activeId !== overId) {
      const targetColTasks = tasks
        .filter((t) => t.columnId === overTask.columnId && t.id !== activeId)
        .sort((a, b) => a.order - b.order);
      const targetIndex = targetColTasks.findIndex((t) => t.id === overTask.id);
      onTaskMove(
        activeId,
        overTask.columnId,
        targetIndex >= 0 ? targetIndex : targetColTasks.length,
      );
    }
  };

  return (
    <div className="space-y-4">
      <BoardStats
        boardName={boardName}
        boardDescription={boardDescription}
        tasks={tasks}
        users={users}
      />

      <BoardFilters
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        assigneeFilter={assigneeFilter}
        onAssigneeChange={setAssigneeFilter}
        sortOption={sortOption}
        onSortChange={setSortOption}
        users={users}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : initialLoading ? (
        <LoadingState columnCount={columns.length} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="This board has no tasks yet"
          description="Create your first task to start organizing work across Backlog, To Do, In Progress, and Done."
          actionLabel="Add First Task"
          onAction={() => handleOpenCreateModal(columns[0]?.id)}
        />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveTaskId(null)}
        >
          <div
            data-testid="kanban-columns-container"
            className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar items-start"
          >
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={tasksByColumn[column.id] ?? []}
                allColumns={columns}
                usersById={usersById}
                onAddTask={handleOpenCreateModal}
                onViewTask={(t) => setViewingTaskId(t.id)}
                onEditTask={handleOpenEditModal}
                onDeleteTask={(t) => setDeletingTask(t)}
                onMoveTask={(id, targetCol) => onTaskMove(id, targetCol)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <div className="w-76 sm:w-80">
                <TaskCard
                  task={activeTask}
                  assignee={usersById[activeTask.assigneeId]}
                  columns={columns}
                  onView={() => {}}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  onMove={() => {}}
                  isOverlay
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {/* Create / Edit Task Modal */}
      {isTaskModalOpen && (
        <TaskModal
          key={editingTask?.id ?? `create-${modalInitialColumnId ?? 'default'}`}
          isOpen={isTaskModalOpen}
          onClose={() => {
            setIsTaskModalOpen(false);
            setEditingTask(null);
          }}
          columns={columns}
          users={users}
          existingTasks={tasks}
          initialColumnId={modalInitialColumnId}
          editingTask={editingTask}
          taskIdPrefix={taskIdPrefix}
          onSubmit={handleTaskFormSubmit}
        />
      )}

      {/* View Task Details Modal */}
      <TaskDetails
        task={viewingTask}
        columns={columns}
        users={users}
        onClose={() => setViewingTaskId(null)}
        onEdit={handleOpenEditModal}
        onDelete={(t) => setDeletingTask(t)}
        onQuickUpdate={onTaskUpdate}
        onMove={(id, targetCol) => onTaskMove(id, targetCol)}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        title="Delete Task"
        subtitle="This action cannot be undone."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {deletingTask?.id}: {deletingTask?.title}
            </span>
            ?
          </p>
          <div className="flex items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setDeletingTask(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deletingTask) {
                  onTaskDelete(deletingTask.id);
                  setDeletingTask(null);
                }
              }}
            >
              Delete Task
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
