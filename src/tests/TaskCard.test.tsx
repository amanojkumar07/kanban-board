import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskCard } from '../components/kanban/TaskCard';
import { DEFAULT_COLUMNS } from '../data/mockBoards';
import { websiteRedesignTasks } from '../data/mockTasks';
import { mockUsers } from '../data/mockUsers';

describe('TaskCard', () => {
  const sampleTask = websiteRedesignTasks[3]; // WEB-104 in-progress
  const assignee = mockUsers.find((u) => u.id === sampleTask.assigneeId);

  it('renders task metadata, priority, assignee, labels, and progress', () => {
    render(
      <TaskCard
        task={sampleTask}
        assignee={assignee}
        columns={DEFAULT_COLUMNS}
        onView={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onMove={vi.fn()}
      />,
    );

    expect(screen.getByText(sampleTask.id)).toBeInTheDocument();
    expect(screen.getByText(sampleTask.title)).toBeInTheDocument();
    expect(screen.getByText(sampleTask.priority)).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
    if (assignee) {
      expect(screen.getByText(assignee.initials)).toBeInTheDocument();
    }
  });

  it('opens the Move Task menu and moves the task using keyboard navigation', async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();

    render(
      <TaskCard
        task={sampleTask}
        assignee={assignee}
        columns={DEFAULT_COLUMNS}
        onView={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onMove={onMove}
      />,
    );

    const moveButton = screen.getByRole('button', {
      name: new RegExp(`Move task ${sampleTask.id}`, 'i'),
    });
    moveButton.focus();
    await user.keyboard('{Enter}');

    const doneMenuItem = screen.getByRole('menuitem', { name: /Done/i });
    expect(doneMenuItem).toBeInTheDocument();

    await user.click(doneMenuItem);
    expect(onMove).toHaveBeenCalledWith(sampleTask.id, 'done');
  });

  it('invokes edit and delete callbacks when action buttons are clicked', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <TaskCard
        task={sampleTask}
        assignee={assignee}
        columns={DEFAULT_COLUMNS}
        onView={vi.fn()}
        onEdit={onEdit}
        onDelete={onDelete}
        onMove={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: `Edit task ${sampleTask.id}` }));
    expect(onEdit).toHaveBeenCalledWith(sampleTask);

    await user.click(screen.getByRole('button', { name: `Delete task ${sampleTask.id}` }));
    expect(onDelete).toHaveBeenCalledWith(sampleTask);
  });
});
