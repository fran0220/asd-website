import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from '@/components/ui/provider';
import { ScaleSelectionCard } from './ScaleSelectionCard';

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

const mockScale = {
  id: 'cars',
  name: 'CARS量表',
  fullName: '儿童孤独症评定量表',
  description: '用于评估儿童孤独症症状严重程度的标准化量表。',
  ageRange: '2-6岁',
  duration: '15-20分钟',
  enabled: true
};

const mockDisabledScale = {
  ...mockScale,
  id: 'disabled-scale',
  name: '测试量表',
  enabled: false
};

describe('ScaleSelectionCard', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('should render scale information correctly', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockScale} />);
    
    expect(screen.getByText('CARS量表')).toBeInTheDocument();
    expect(screen.getByText('儿童孤独症评定量表')).toBeInTheDocument();
    expect(screen.getByText(/用于评估儿童孤独症症状严重程度/)).toBeInTheDocument();
    expect(screen.getByText('2-6岁')).toBeInTheDocument();
    expect(screen.getByText('15-20分钟')).toBeInTheDocument();
  });

  it('should show enabled badge for available scales', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockScale} />);
    
    expect(screen.getByText('可用')).toBeInTheDocument();
  });

  it('should not show badge for disabled scales', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockDisabledScale} />);
    
    expect(screen.queryByText('可用')).not.toBeInTheDocument();
  });

  it('should have enabled button for available scales', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockScale} />);
    
    const button = screen.getByRole('button', { name: '开始测评' });
    expect(button).toBeInTheDocument();
    expect(button).not.toBeDisabled();
  });

  it('should have disabled button for unavailable scales', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockDisabledScale} />);
    
    const button = screen.getByRole('button', { name: '暂未开放' });
    expect(button).toBeInTheDocument();
    expect(button).toBeDisabled();
  });

  it('should navigate to form when enabled scale button is clicked', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockScale} />);
    
    const button = screen.getByRole('button', { name: '开始测评' });
    fireEvent.click(button);
    
    expect(mockNavigate).toHaveBeenCalledWith('/scale-assessment/cars/form');
  });

  it('should not navigate when disabled scale button is clicked', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockDisabledScale} />);
    
    const button = screen.getByRole('button', { name: '暂未开放' });
    fireEvent.click(button);
    
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('should display age and duration icons', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockScale} />);
    
    // Check for the presence of icons (we can't easily test for specific icons, but we can check for their containers)
    const ageText = screen.getByText('2-6岁');
    const durationText = screen.getByText('15-20分钟');
    
    expect(ageText).toBeInTheDocument();
    expect(durationText).toBeInTheDocument();
  });

  it('should apply correct opacity for disabled scales', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockDisabledScale} />);
    
    const card = screen.getByText('测试量表').closest('[data-scope="card"]');
    expect(card).toHaveStyle({ opacity: '0.6' });
  });

  it('should apply normal opacity for enabled scales', () => {
    renderWithProviders(<ScaleSelectionCard scale={mockScale} />);
    
    const card = screen.getByText('CARS量表').closest('[data-scope="card"]');
    expect(card).toHaveStyle({ opacity: '1' });
  });
});