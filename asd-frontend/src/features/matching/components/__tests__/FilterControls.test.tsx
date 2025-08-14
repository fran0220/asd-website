import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChakraProvider } from '@chakra-ui/react';
import { FilterControls } from '../FilterControls';
import type { FilterParams } from '../../types';

// Test wrapper with ChakraProvider
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <ChakraProvider>{children}</ChakraProvider>
);

const renderWithChakra = (component: React.ReactElement) => {
  return render(component, { wrapper: TestWrapper });
};

describe('FilterControls', () => {
  const defaultProps = {
    userRole: 'parent' as const,
    onFiltersChange: vi.fn(),
    initialFilters: {} as FilterParams,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders with default state', () => {
    renderWithChakra(<FilterControls {...defaultProps} />);
    
    expect(screen.getByText('筛选条件')).toBeInTheDocument();
    expect(screen.getByText('展开筛选')).toBeInTheDocument();
    expect(screen.getByText('清除筛选')).toBeInTheDocument();
  });

  it('shows parent-specific filters when userRole is parent', async () => {
    renderWithChakra(<FilterControls {...defaultProps} />);
    
    // Expand filters
    await userEvent.click(screen.getByText('展开筛选'));
    
    await waitFor(() => {
      expect(screen.getByText('专业领域')).toBeInTheDocument();
      expect(screen.getByText('服务方式')).toBeInTheDocument();
      expect(screen.getByText('时薪范围')).toBeInTheDocument();
      expect(screen.getByText('地理位置')).toBeInTheDocument();
    });
  });

  it('shows professional-specific filters when userRole is professional', async () => {
    renderWithChakra(
      <FilterControls {...defaultProps} userRole="professional" />
    );
    
    // Expand filters
    await userEvent.click(screen.getByText('展开筛选'));
    
    await waitFor(() => {
      expect(screen.getByText('需求紧急度')).toBeInTheDocument();
      expect(screen.getByText('预算范围')).toBeInTheDocument();
      expect(screen.getByText('地理位置')).toBeInTheDocument();
    });
  });

  it('toggles filter panel open/close', async () => {
    renderWithChakra(<FilterControls {...defaultProps} />);
    
    const toggleButton = screen.getByText('展开筛选');
    
    // Initially collapsed
    expect(screen.queryByText('专业领域')).not.toBeInTheDocument();
    
    // Expand
    await userEvent.click(toggleButton);
    expect(screen.getByText('收起筛选')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByText('专业领域')).toBeInTheDocument();
    });
    
    // Collapse
    await userEvent.click(screen.getByText('收起筛选'));
    expect(screen.getByText('展开筛选')).toBeInTheDocument();
  });

  it('shows loading indicator when isSearching is true', () => {
    renderWithChakra(
      <FilterControls {...defaultProps} isSearching={true} />
    );
    
    expect(screen.getByText('搜索中...')).toBeInTheDocument();
  });

  it('calls onFiltersChange when specialty filter changes', async () => {
    const onFiltersChange = vi.fn();
    renderWithChakra(
      <FilterControls {...defaultProps} onFiltersChange={onFiltersChange} />
    );
    
    // Expand filters
    await userEvent.click(screen.getByText('展开筛选'));
    
    await waitFor(() => {
      expect(screen.getByText('心理咨询')).toBeInTheDocument();
    });
    
    // Select specialty
    await userEvent.click(screen.getByText('心理咨询'));
    
    await waitFor(() => {
      expect(onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          specialties: ['psychologist']
        })
      );
    });
  });

  it('calls onFiltersChange when service type changes', async () => {
    const onFiltersChange = vi.fn();
    renderWithChakra(
      <FilterControls {...defaultProps} onFiltersChange={onFiltersChange} />
    );
    
    // Expand filters
    await userEvent.click(screen.getByText('展开筛选'));
    
    await waitFor(() => {
      expect(screen.getByText('仅在线服务')).toBeInTheDocument();
    });
    
    // Select service type
    await userEvent.click(screen.getByText('仅在线服务'));
    
    await waitFor(() => {
      expect(onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          serviceType: 'online'
        })
      );
    });
  });

  it('clears all filters when clear button is clicked', async () => {
    const onFiltersChange = vi.fn();
    const initialFilters: FilterParams = {
      specialties: ['psychologist'],
      serviceType: 'online'
    };
    
    renderWithChakra(
      <FilterControls 
        {...defaultProps} 
        onFiltersChange={onFiltersChange}
        initialFilters={initialFilters}
      />
    );
    
    // Clear button should be enabled
    expect(screen.getByText('清除筛选')).not.toBeDisabled();
    
    // Click clear
    await userEvent.click(screen.getByText('清除筛选'));
    
    expect(onFiltersChange).toHaveBeenCalledWith({});
  });

  it('disables clear button when no filters are active', () => {
    renderWithChakra(<FilterControls {...defaultProps} />);
    
    expect(screen.getByText('清除筛选')).toBeDisabled();
  });

  it('initializes with provided initial filters', () => {
    const initialFilters: FilterParams = {
      specialties: ['psychologist'],
      location: 'beijing'
    };
    
    renderWithChakra(
      <FilterControls {...defaultProps} initialFilters={initialFilters} />
    );
    
    // Clear button should be enabled since we have filters
    expect(screen.getByText('清除筛选')).not.toBeDisabled();
  });
});