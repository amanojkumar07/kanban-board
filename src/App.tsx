import { Database, FlaskConical, RotateCcw } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Button } from './components/common/Button';
import { ToastContainer, type ToastMessage } from './components/common/Toast';
import { KanbanBoard } from './components/kanban/KanbanBoard';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { PlaceholderSectionView } from './components/layout/PlaceholderSectionView';
import type { NavSection } from './components/layout/Sidebar';
import { useKanban } from './hooks/useKanban';
import { useTheme } from './hooks/useTheme';
import type { Task } from './types/task';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    datasets,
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
  } = useKanban();

  const [activeSection, setActiveSection] = useState<NavSection>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [createModalKey, setCreateModalKey] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showDevPanel, setShowDevPanel] = useState(false);

  const addToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleTaskMove = useCallback(
    (taskId: string, targetColumnId: string, newIndex?: number) => {
      const prevTask = tasks.find((t) => t.id === taskId);
      moveTask(taskId, targetColumnId, newIndex);
      if (prevTask && prevTask.columnId !== targetColumnId) {
        const colName =
          activeDataset.columns.find((c) => c.id === targetColumnId)?.title ??
          targetColumnId;
        addToast(`Moved ${taskId} to ${colName}`, 'info');
      }
    },
    [tasks, moveTask, activeDataset.columns, addToast],
  );

  const handleTaskCreate = useCallback(
    (newTask: Task) => {
      createTask(newTask);
      addToast(`Created task ${newTask.id}`, 'success');
    },
    [createTask, addToast],
  );

  const handleTaskUpdate = useCallback(
    (taskId: string, updates: Partial<Task>) => {
      updateTask(taskId, updates);
      addToast(`Updated ${taskId}`, 'success');
    },
    [updateTask, addToast],
  );

  const handleTaskDelete = useCallback(
    (taskId: string) => {
      deleteTask(taskId);
      addToast(`Deleted ${taskId}`, 'info');
    },
    [deleteTask, addToast],
  );

  const handleRetry = useCallback(() => {
    setError(null);
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      addToast('Board data reloaded', 'success');
    }, 450);
  }, [setError, setIsLoading, addToast]);

  return (
    <DashboardLayout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      boardTitle={activeDataset.name}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      theme={theme}
      onToggleTheme={toggleTheme}
      onAddTask={() => {
        setActiveSection('kanban');
        setCreateModalKey((k) => k + 1);
      }}
    >
      {/* Dataset Switcher & Dev State Demo Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Select board dataset"
          className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Database className="w-3.5 h-3.5 text-indigo-500" />
            Dataset:
          </span>
          {datasets.map((ds) => {
            const isSelected = ds.id === activeDataset.id;
            return (
              <button
                key={ds.id}
                type="button"
                onClick={() => {
                  switchDataset(ds.id);
                  setSearchQuery('');
                  addToast(`Switched to ${ds.name}`, 'info');
                }}
                aria-pressed={isSelected}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {ds.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {import.meta.env.DEV && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowDevPanel((prev) => !prev)}
              leftIcon={<FlaskConical className="w-3.5 h-3.5 text-violet-500" />}
              aria-expanded={showDevPanel}
            >
              State Demo
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              resetActiveDataset();
              addToast(`Reset ${activeDataset.name} sample tasks`, 'info');
            }}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Reset Sample Data
          </Button>
        </div>
      </div>

      {/* Development-only State Demonstration Panel */}
      {import.meta.env.DEV && showDevPanel && (
        <section
          aria-label="Development state demonstration panel"
          className="mb-4 rounded-xl border border-violet-200 dark:border-violet-900/60 bg-violet-50/70 dark:bg-violet-950/30 p-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="text-xs">
            <span className="font-semibold text-violet-900 dark:text-violet-200">
              Dev State Simulator:
            </span>{' '}
            <span className="text-violet-700 dark:text-violet-300">
              Test loading, empty, error, and normal states.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setError(null);
                setIsLoading(true);
              }}
            >
              Simulate Loading
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setIsLoading(false);
                setError(null);
                clearActiveDatasetTasks();
              }}
            >
              Simulate Empty
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setIsLoading(false);
                setError(
                  'Simulated network timeout while syncing Kanban board tasks. Please retry.',
                );
              }}
            >
              Simulate Error
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                resetActiveDataset();
              }}
            >
              Restore Normal
            </Button>
          </div>
        </section>
      )}

      {activeSection === 'kanban' ? (
        <KanbanBoard
          columns={activeDataset.columns}
          tasks={tasks}
          users={activeDataset.users}
          initialLoading={isLoading}
          error={error}
          onTaskMove={handleTaskMove}
          onTaskCreate={handleTaskCreate}
          onTaskUpdate={handleTaskUpdate}
          onTaskDelete={handleTaskDelete}
          onRetry={handleRetry}
          boardName={activeDataset.name}
          boardDescription={activeDataset.description}
          taskIdPrefix={activeDataset.taskIdPrefix}
          externalSearchQuery={searchQuery}
          onExternalSearchChange={setSearchQuery}
          createModalRequestKey={createModalKey}
        />
      ) : (
        <PlaceholderSectionView
          section={activeSection}
          boardName={activeDataset.name}
          tasks={tasks}
          users={activeDataset.users}
          onGoToBoard={() => setActiveSection('kanban')}
          onResetBoard={() => {
            resetActiveDataset();
            addToast(`Reset ${activeDataset.name} sample tasks`, 'info');
          }}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </DashboardLayout>
  );
}

export default App;
