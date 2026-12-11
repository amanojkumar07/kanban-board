import { useCallback, useEffect, useMemo, useState } from 'react';
import { BOARD_DATASETS } from '../data/mockBoards';
import type { BoardDataset } from '../types/board';
import type { Task } from '../types/task';

const ACTIVE_DATASET_KEY = 'taskflow-active-dataset';
const TASKS_STORAGE_PREFIX = 'taskflow-tasks-v1-';

function loadTasksForDataset(dataset: BoardDataset): Task[] {
  if (typeof window === 'undefined') return dataset.tasks;
  try {
    const raw = window.localStorage.getItem(`${TASKS_STORAGE_PREFIX}${dataset.id}`);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed as Task[];
      }
    }
  } catch {
    // Fallback to default dataset tasks if storage is corrupt
  }
  return dataset.tasks;
}

function getInitialDatasetId(): string {
  if (typeof window === 'undefined') return BOARD_DATASETS[0].id;
  try {
    const stored = window.localStorage.getItem(ACTIVE_DATASET_KEY);
    if (stored && BOARD_DATASETS.some((d) => d.id === stored)) {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return BOARD_DATASETS[0].id;
}

export function useKanban() {
  const [activeDatasetId, setActiveDatasetId] = useState<string>(getInitialDatasetId);

  const activeDataset = useMemo(
    () => BOARD_DATASETS.find((d) => d.id === activeDatasetId) ?? BOARD_DATASETS[0],
    [activeDatasetId],
  );

  const [tasksByDataset, setTasksByDataset] = useState<Record<string, Task[]>>(() => {
    const initial: Record<string, Task[]> = {};
    for (const ds of BOARD_DATASETS) {
      initial[ds.id] = loadTasksForDataset(ds);
    }
    return initial;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tasks = tasksByDataset[activeDataset.id] ?? activeDataset.tasks;

  // Persist active dataset ID
  useEffect(() => {
    try {
      window.localStorage.setItem(ACTIVE_DATASET_KEY, activeDataset.id);
    } catch {
      // Ignore storage errors
    }
  }, [activeDataset.id]);

  // Persist tasks for the active dataset
  useEffect(() => {
    try {
      window.localStorage.setItem(
        `${TASKS_STORAGE_PREFIX}${activeDataset.id}`,
        JSON.stringify(tasks),
      );
    } catch {
      // Ignore storage errors
    }
  }, [activeDataset.id, tasks]);

  const setCurrentTasks = useCallback(
    (updater: (prev: Task[]) => Task[]) => {
      setTasksByDataset((prev) => ({
        ...prev,
        [activeDataset.id]: updater(prev[activeDataset.id] ?? activeDataset.tasks),
      }));
    },
    [activeDataset.id, activeDataset.tasks],
  );

  const moveTask = useCallback(
    (taskId: string, targetColumnId: string, newIndex?: number) => {
      setCurrentTasks((prev) => {
        const movingTask = prev.find((t) => t.id === taskId);
        if (!movingTask) return prev;

        const withoutTask = prev.filter((t) => t.id !== taskId);
        const targetColumnTasks = withoutTask
          .filter((t) => t.columnId === targetColumnId)
          .sort((a, b) => a.order - b.order);

        const insertAt =
          newIndex !== undefined
            ? Math.max(0, Math.min(newIndex, targetColumnTasks.length))
            : targetColumnTasks.length;

        const updatedTask: Task = {
          ...movingTask,
          columnId: targetColumnId,
          progress:
            targetColumnId === 'done'
              ? 100
              : movingTask.progress === 100 && targetColumnId !== 'done'
                ? 75
                : movingTask.progress,
        };

        targetColumnTasks.splice(insertAt, 0, updatedTask);

        // Re-index target column orders
        const reindexedTarget = targetColumnTasks.map((t, idx) => ({
          ...t,
          order: idx,
        }));

        // Re-index source column orders if different
        const otherTasks = withoutTask.filter((t) => t.columnId !== targetColumnId);
        const sourceColumnId = movingTask.columnId;
        const normalizedOthers =
          sourceColumnId === targetColumnId
            ? otherTasks
            : otherTasks.map((t) => {
                if (t.columnId !== sourceColumnId) return t;
                const sourceColList = otherTasks
                  .filter((s) => s.columnId === sourceColumnId)
                  .sort((a, b) => a.order - b.order);
                return { ...t, order: sourceColList.findIndex((s) => s.id === t.id) };
              });

        return [...normalizedOthers, ...reindexedTarget];
      });
    },
    [setCurrentTasks],
  );

  const createTask = useCallback(
    (newTask: Task) => {
      setCurrentTasks((prev) => {
        const colTasks = prev.filter((t) => t.columnId === newTask.columnId);
        const nextOrder = colTasks.length;
        return [...prev, { ...newTask, order: nextOrder }];
      });
    },
    [setCurrentTasks],
  );

  const updateTask = useCallback(
    (taskId: string, updates: Partial<Task>) => {
      setCurrentTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
      );
    },
    [setCurrentTasks],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      setCurrentTasks((prev) => prev.filter((t) => t.id !== taskId));
    },
    [setCurrentTasks],
  );

  const switchDataset = useCallback((datasetId: string) => {
    setError(null);
    setActiveDatasetId(datasetId);
  }, []);

  const resetActiveDataset = useCallback(() => {
    const fresh = BOARD_DATASETS.find((d) => d.id === activeDataset.id);
    if (!fresh) return;
    setError(null);
    setIsLoading(false);
    setTasksByDataset((prev) => ({
      ...prev,
      [fresh.id]: fresh.tasks,
    }));
  }, [activeDataset.id]);

  const clearActiveDatasetTasks = useCallback(() => {
    setCurrentTasks(() => []);
  }, [setCurrentTasks]);

  return {
    datasets: BOARD_DATASETS,
    activeDataset,
    tasks,
    isLoading,
    error,
    setIsLoading,
    setError,
    switchDataset,
    moveTask,
    createTask,
    updateTask,
    deleteTask,
    resetActiveDataset,
    clearActiveDatasetTasks,
  };
}
