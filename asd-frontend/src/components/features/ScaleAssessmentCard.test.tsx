import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from '@/components/ui/provider';
import { ScaleAssessmentCard } from './ScaleAssessmentCard';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <Provider>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};

describe('ScaleAssessmentCard', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('should render card with correct content', () => {
    renderWithProviders(<ScaleAssessmentCard />);
    
    expect(screen.getByText('量表测评')).toBeInTheDocument();
    expect(screen.getByText(/使用专业量表进行心理健康评估/)).toBeInTheDocument();
    expect(screen.getByText('开始测评')).toBeInTheDocument();
  });

  it('should have hover effects applied', () => {
    renderWithProviders(<ScaleAssessmentCard />);
    
    const card = screen.getByRole('button', { name: /开始测评/ }).closest('[data-scope="card"]');
    expect(card).toHaveStyle({ cursor: 'pointer' });
  });

  it('should navigate to scale assessment center when clicked', () => {
    renderWithProviders(<ScaleAssessmentCard />);
    
    const card = screen.getByText('量表测评').closest('[data-scope="card"]');
    fireEvent.click(card!);
    
    expect(mockNavigate).toHaveBeenCalledWith('/scale-assessment');
  });

  it('should navigate when button is clicked', () => {
    renderWithProviders(<ScaleAssessmentCard />);
    
    const button = screen.getByRole('button', { name: '开始测评' });
    fireEvent.click(button);
    
    expect(mockNavigate).toHaveBeenCalledWith('/scale-assessment');
  });

  it('should display the icon', () => {
    renderWithProviders(<ScaleAssessmentCard />);
    
    const iconContainer = screen.getByRole('button', { name: '开始测评' })
      .closest('[data-scope="card"]')
      ?.querySelector('[data-scope="card"] svg');
    
    expect(iconContainer).toBeInTheDocument();
  });

  it('should have accessible button', () => {
    renderWithProviders(<ScaleAssessmentCard />);
    
    const button = screen.getByRole('button', { name: '开始测评' });
    expect(button).toBeInTheDocument();
    expect(button).not.toBeDisabled();
  });
});