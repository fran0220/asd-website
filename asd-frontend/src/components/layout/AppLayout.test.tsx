import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { Provider } from '../ui/provider';

// Mock react-router-dom navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderWithProviders = (component: React.ReactElement, initialRoute = '/app/matching') => {
  return render(
    <Provider>
      <MemoryRouter initialEntries={[initialRoute]}>
        {component}
      </MemoryRouter>
    </Provider>
  );
};

describe('AppLayout', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders all five navigation tabs', () => {
    renderWithProviders(<AppLayout />);
    
    expect(screen.getByText('匹配')).toBeInTheDocument();
    expect(screen.getByText('合作')).toBeInTheDocument();
    expect(screen.getByText('AI助手')).toBeInTheDocument();
    expect(screen.getByText('功能')).toBeInTheDocument();
    expect(screen.getByText('个人')).toBeInTheDocument();
  });

  it('highlights the active tab based on current route', () => {
    renderWithProviders(<AppLayout />, '/app/matching');
    
    const matchingButton = screen.getByRole('button', { name: /匹配/i });
    const collaborationButton = screen.getByRole('button', { name: /合作/i });
    
    // Active tab should have brand color styling
    expect(matchingButton).toHaveStyle({ color: 'var(--chakra-colors-brand-solid)' });
    expect(collaborationButton).toHaveStyle({ color: 'var(--chakra-colors-gray-500)' });
  });

  it('navigates to correct route when tab is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppLayout />);
    
    const collaborationTab = screen.getByRole('button', { name: /合作/i });
    await user.click(collaborationTab);
    
    expect(mockNavigate).toHaveBeenCalledWith('/app/collaboration');
  });

  it('has proper accessibility attributes', () => {
    renderWithProviders(<AppLayout />);
    
    const navButtons = screen.getAllByRole('button');
    expect(navButtons).toHaveLength(5);
    
    navButtons.forEach(button => {
      expect(button).toBeVisible();
    });
  });

  it('renders navigation at bottom of screen', () => {
    renderWithProviders(<AppLayout />);
    
    const nav = screen.getByRole('navigation');
    expect(nav).toHaveStyle({ 
      position: 'fixed',
      bottom: '0'
    });
  });
});