import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { MyTasksPage } from './MyTasksPage';
import { taskService } from '../services/taskService';

vi.mock('../services/taskService', () => ({
  taskService: {
    getAll: vi.fn(),
    updateStatus: vi.fn(),
  },
}));

describe('MyTasksPage & KanbanBoard', () => {
  it('renders tasks in Kanban board, switches to List view, and updates task status', async () => {
    const sampleTasks = [
      {
        _id: 't1',
        title: 'Build Kanban Board',
        status: 'TODO',
        priority: 'HIGH',
        project: { _id: 'p1', name: 'TeamFlow' },
        assignedTo: { _id: 'u1', name: 'Alice' },
        commentCount: 2,
        labels: ['ui'],
      },
    ];

    taskService.getAll.mockResolvedValue({ items: sampleTasks });
    taskService.updateStatus.mockResolvedValueOnce({
      ...sampleTasks[0],
      status: 'IN_PROGRESS',
    });

    render(<MyTasksPage />);

    expect(await screen.findByText('Build Kanban Board')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'To Do' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'In Progress' })).toBeInTheDocument();

    const select = screen.getByLabelText(/change status for build kanban board/i);
    fireEvent.change(select, { target: { value: 'IN_PROGRESS' } });

    await waitFor(() => {
      expect(taskService.updateStatus).toHaveBeenCalledWith('t1', 'IN_PROGRESS');
    });

    fireEvent.click(screen.getByRole('button', { name: /list/i }));
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
});
