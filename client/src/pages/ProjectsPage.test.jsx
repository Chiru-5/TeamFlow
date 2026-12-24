import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { ProjectsPage } from './ProjectsPage';
import { projectService } from '../services/projectService';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { _id: 'u1', name: 'Manager', role: 'MANAGER' } }),
}));

vi.mock('../services/projectService', () => ({
  projectService: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

describe('ProjectsPage', () => {
  it('renders project cards and allows creating a new project', async () => {
    projectService.getAll.mockResolvedValue({
      items: [
        {
          _id: 'p1',
          name: 'Website Redesign',
          description: 'Refresh landing pages',
          status: 'ACTIVE',
          owner: { _id: 'u1', name: 'Manager' },
          members: [{ _id: 'u1', name: 'Manager' }],
          totalTasks: 4,
          completedTasks: 2,
          progress: 50,
        },
      ],
    });
    projectService.create.mockResolvedValueOnce({ _id: 'p2', name: 'API V2' });

    render(
      <MemoryRouter>
        <ProjectsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Website Redesign')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /new project/i }));
    fireEvent.change(screen.getByLabelText(/project name/i), { target: { value: 'API V2' } });
    fireEvent.click(screen.getByRole('button', { name: /create project/i }));

    await waitFor(() => {
      expect(projectService.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'API V2', status: 'ACTIVE' })
      );
    });
  });
});
