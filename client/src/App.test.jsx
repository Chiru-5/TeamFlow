import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders TeamFlow heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /TeamFlow/i })).toBeInTheDocument();
  });
});
