import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';
import { authService } from './services/authService';

vi.mock('./services/authService', () => ({
  authService: {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

describe('App', () => {
  it('renders login screen when user is not authenticated', async () => {
    authService.getMe.mockRejectedValueOnce(new Error('Unauthorized'));
    render(<App />);
    expect(await screen.findByRole('heading', { name: /Sign in to TeamFlow/i })).toBeInTheDocument();
  });
});
