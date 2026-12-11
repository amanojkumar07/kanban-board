import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { KanbanBoard } from '../components/kanban/KanbanBoard';
import { BOARD_DATASETS, DEFAULT_COLUMNS } from '../data/mockBoards';
import { mobileAppTasks, websiteRedesignTasks } from '../data/mockTasks';
import { mockUsers } from '../data/mockUsers';
import type { Task } from '../types/task';

/**
 * Stateful test harness wrapping the reusable KanbanBoard component.
 */
function StatefulBoardHarness({
  initialTasks = websiteRedesignTasks,
  boardName = 'Website Redesign',
  taskIdPrefix = 'WEB',
}: {
  initialTasks?: Task[];
  boardName?: string;
  taskIdPrefix?: string;
}) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const handleMove = (taskId: string, targetColumnId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, columnId: targetColumnId } : t)),
    );
  };

  const handleCreate = (newTask: Task) => {
    setTasks((prev) => [...prev, newTask]);
  };

  const handleUpdate = (taskId: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
    );
  };

  const handleDelete = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  return (
    <KanbanBoard
      columns={DEFAULT_COLUMNS}
      tasks={tasks}
      users={mockUsers}
      boardName={boardName}
      taskIdPrefix={taskIdPrefix}
      onTaskMove={handleMove}
      onTaskCreate={handleCreate}
      onTaskUpdate={handleUpdate}
      onTaskDelete={handleDelete}
    />
  );
}

describe('KanbanBoard', () => {
  it('renders all four columns and distributes tasks accurately', () => {
    render(<StatefulBoardHarness />);

    expect(screen.getByTestId('kanban-column-backlog')).toBeInTheDocument();
    expect(screen.getByTestId('kanban-column-todo')).toBeInTheDocument();
    expect(screen.getByTestId('kanban-column-in-progress')).toBeInTheDocument();
    expect(screen.getByTestId('kanban-column-done')).toBeInTheDocument();

    expect(screen.getByTestId('column-count-backlog')).toHaveTextContent('4');
    expect(screen.getByTestId('column-count-todo')).toHaveTextContent('4');
    expect(screen.getByTestId('column-count-in-progress')).toHaveTextContent('3');
    expect(screen.getByTestId('column-count-done')).toHaveTextContent('3');
    expect(screen.getByTestId('stat-total')).toHaveTextContent('14');
  });

  it('creates a new task and prevents invalid form submission', async () => {
    const user = userEvent.setup({ delay: null });
    render(<StatefulBoardHarness />);

    await user.click(screen.getByRole('button', { name: 'Add task to To Do' }));

    // Submit empty form to trigger validation
    await user.click(screen.getByRole('button', { name: 'Create Task' }));
    expect(screen.getByText('Task title is required.')).toBeInTheDocument();
    expect(screen.getByText('Short description is required.')).toBeInTheDocument();

    // Fill valid values and submit
    await user.type(screen.getByLabelText(/Task Title/i), 'Launch analytics dashboard');
    await user.type(
      screen.getByLabelText(/Short Description/i),
      'Track conversion funnel events and core web vitals.',
    );
    await user.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(screen.getByText('Launch analytics dashboard')).toBeInTheDocument();
    expect(screen.getByTestId('column-count-todo')).toHaveTextContent('5');
  });

  it('edits an existing task', async () => {
    const user = userEvent.setup({ delay: null });
    render(<StatefulBoardHarness />);

    await user.click(screen.getByRole('button', { name: 'Edit task WEB-107' }));
    const titleInput = screen.getByLabelText(/Task Title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated case study template');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(screen.getByText('Updated case study template')).toBeInTheDocument();
  });

  it('deletes a task after confirmation', async () => {
    const user = userEvent.setup({ delay: null });
    render(<StatefulBoardHarness />);

    await user.click(screen.getByRole('button', { name: 'Delete task WEB-110' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const confirmBtn = within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Delete Task',
    });
    await user.click(confirmBtn);

    expect(screen.queryByTestId('task-card-WEB-110')).not.toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('13');
  });

  it('moves a task between columns via keyboard-accessible Move Task menu', async () => {
    const user = userEvent.setup({ delay: null });
    render(<StatefulBoardHarness />);

    const todoCol = screen.getByTestId('kanban-column-todo');
    expect(within(todoCol).getByTestId('task-card-WEB-107')).toBeInTheDocument();

    const moveBtn = screen.getByRole('button', { name: /Move task WEB-107/i });
    moveBtn.focus();
    await user.keyboard('{Enter}');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    const doneItem = screen.getByRole('menuitem', { name: /Done/i });
    await user.click(doneItem);

    const doneCol = screen.getByTestId('kanban-column-done');
    expect(within(doneCol).getByTestId('task-card-WEB-107')).toBeInTheDocument();
    expect(screen.getByTestId('column-count-todo')).toHaveTextContent('3');
    expect(screen.getByTestId('column-count-done')).toHaveTextContent('4');
  });

  it('searches and filters tasks by priority and assignee', async () => {
    const user = userEvent.setup({ delay: null });
    render(<StatefulBoardHarness />);

    const searchInput = screen.getByLabelText('Filter tasks');
    await user.type(searchInput, 'WCAG');
    expect(screen.getByTestId('task-card-WEB-105')).toBeInTheDocument();
    expect(screen.queryByTestId('task-card-WEB-101')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'Critical');
    expect(screen.getByTestId('task-card-WEB-102')).toBeInTheDocument();
    expect(screen.queryByTestId('task-card-WEB-110')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    await user.selectOptions(screen.getByLabelText('Filter by assignee'), 'usr-3');
    expect(screen.getByTestId('task-card-WEB-105')).toBeInTheDocument();
  });

  it('renders loading, empty, and error states properly', async () => {
    const user = userEvent.setup({ delay: null });
    const onRetry = vi.fn();

    const { rerender } = render(
      <KanbanBoard
        columns={DEFAULT_COLUMNS}
        tasks={[]}
        users={mockUsers}
        initialLoading
        onTaskMove={vi.fn()}
        onTaskCreate={vi.fn()}
        onTaskUpdate={vi.fn()}
        onTaskDelete={vi.fn()}
      />,
    );
    expect(screen.getByRole('status', { name: 'Loading Kanban board' })).toBeInTheDocument();

    rerender(
      <KanbanBoard
        columns={DEFAULT_COLUMNS}
        tasks={[]}
        users={mockUsers}
        onTaskMove={vi.fn()}
        onTaskCreate={vi.fn()}
        onTaskUpdate={vi.fn()}
        onTaskDelete={vi.fn()}
      />,
    );
    expect(screen.getByText('This board has no tasks yet')).toBeInTheDocument();

    rerender(
      <KanbanBoard
        columns={DEFAULT_COLUMNS}
        tasks={websiteRedesignTasks}
        users={mockUsers}
        error="Failed to fetch tasks"
        onRetry={onRetry}
        onTaskMove={vi.fn()}
        onTaskCreate={vi.fn()}
        onTaskUpdate={vi.fn()}
        onTaskDelete={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Failed to fetch tasks');
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('works seamlessly as a reusable component with the second dataset', () => {
    const secondDataset = BOARD_DATASETS[1];
    render(
      <StatefulBoardHarness
        initialTasks={mobileAppTasks}
        boardName={secondDataset.name}
        taskIdPrefix={secondDataset.taskIdPrefix}
      />,
    );

    expect(screen.getByText('Mobile App Development')).toBeInTheDocument();
    expect(screen.getByTestId('task-card-MOB-201')).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('12');
  });
});
