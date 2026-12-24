import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { DashboardPage } from './DashboardPage';
import { dashboardService } from '../services/dashboardService';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Jane Manager', role: 'MANAGER' } }),
}));

vi.mock('../services/dashboardService', () => ({
  dashboardService: {
    getOverview: vi.fn(),
    getTaskStatistics: vi.fn(),
    getRecentActivity: vi.fn(),
    getUpcomingDeadlines: vi.fn(),
  },
}));

vi.mock('recharts', async () => {
  const actual = await vi.importActual('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => <div style={{ width: 500, height: 250 }}>{children}</div>,
  };
});

describe('DashboardPage', () => {
  it('renders KPI stats, recent activity, and upcoming deadlines from API', async () => {
    dashboardService.getOverview.mockResolvedValueOnce({
      totalProjects: 3,
      totalTasks: 12,
      completedTasks: 5,
      pendingTasks: 7,
      overdueTasks: 2,
    });
    dashboardService.getTaskStatistics.mockResolvedValueOnce({
      byStatus: [
        { status: 'TODO', label: 'To Do', count: 4 },
        { status: 'IN_PROGRESS', label: 'In Progress', count: 3 },
        { status: 'IN_REVIEW', label: 'In Review', count: 0 },
        { status: 'COMPLETED', label: 'Completed', count: 5 },
      ],
      byPriority: [
        { priority: 'LOW', label: 'Low', count: 2 },
        { priority: 'MEDIUM', label: 'Medium', count: 6 },
        { priority: 'HIGH', label: 'High', count: 3 },
        { priority: 'URGENT', label: 'Urgent', count: 1 },
      ],
    });
    dashboardService.getRecentActivity.mockResolvedValueOnce([
      {
        _id: 'a1',
        description: 'Created API Integration task',
        actor: { name: 'Jane Manager' },
        project: { name: 'TeamFlow' },
        createdAt: new Date().toISOString(),
      },
    ]);
    dashboardService.getUpcomingDeadlines.mockResolvedValueOnce([
      {
        _id: 't1',
        title: 'Finalize Auth Tests',
        project: { name: 'TeamFlow' },
        assignedTo: { name: 'Jane Manager' },
        dueDate: new Date(Date.now() + 86400000).toISOString(),
      },
    ]);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Jane/i)).toBeInTheDocument();
    });
    expect(screen.getByText('Total Projects')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Created API Integration task')).toBeInTheDocument();
    expect(screen.getByText('Finalize Auth Tests')).toBeInTheDocument();
  });

  it('renders error alert when dashboard API fails', async () => {
    dashboardService.getOverview.mockRejectedValueOnce({ message: 'Network error' });
    dashboardService.getTaskStatistics.mockResolvedValueOnce({ byStatus: [], byPriority: [] });
    dashboardService.getRecentActivity.mockResolvedValueOnce([]);
    dashboardService.getUpcomingDeadlines.mockResolvedValueOnce([]);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
  });
});
