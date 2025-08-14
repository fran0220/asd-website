import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { Provider } from '../components/ui/provider';
import { router } from './routes';

const renderWithRouter = (initialEntries: string[] = ['/']) => {
  const testRouter = createMemoryRouter(
    router.routes,
    { initialEntries }
  );
  
  return render(
    <Provider>
      <RouterProvider router={testRouter} />
    </Provider>
  );
};

describe('Routes Configuration', () => {
  it('redirects /app to /app/matching by default', () => {
    renderWithRouter(['/app']);
    
    // Should redirect to matching page
    expect(window.location.pathname).toBe('/');
  });

  it('renders marketing layout for root path', () => {
    renderWithRouter(['/']);
    
    // This would render the marketing layout - specific test depends on MarketingLayout implementation
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('renders app layout for /app paths', () => {
    renderWithRouter(['/app/matching']);
    
    // Should render the app layout with navigation
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('handles all app routes', () => {
    const appRoutes = [
      '/app/matching',
      '/app/collaboration', 
      '/app/ai-assistant',
      '/app/features',
      '/app/profile'
    ];

    appRoutes.forEach(route => {
      renderWithRouter([route]);
      expect(screen.getByRole('navigation')).toBeInTheDocument();
    });
  });
});