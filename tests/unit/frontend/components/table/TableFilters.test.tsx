/**
 * TableFilters Component Tests
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { describe, it, expect, vi } from 'vitest';
import TableFilters, { type FilterConfig } from '../../../../../asd-frontend/src/shared/components/table/TableFilters';

const renderWithChakra = (component: React.ReactElement) => {
  return render(
    <ChakraProvider>
      {component}
    </ChakraProvider>
  );
};

const mockFilterConfig: FilterConfig[] = [
  {
    key: 'status',
    value: '',
    type: 'select',
    options: [
      { label: 'Active', value: 'active' },
      { label: 'Inactive', value: 'inactive' },
    ]
  },
  {
    key: 'name',
    value: '',
    type: 'text'
  },
  {
    key: 'created',
    value: '',
    type: 'date'
  }
];

describe('TableFilters', () => {
  it('renders search input when onSearch is provided', () => {
    const onSearch = vi.fn();
    
    renderWithChakra(
      <TableFilters
        searchQuery=""
        onSearch={onSearch}
        searchPlaceholder="Search items..."
      />
    );

    const searchInput = screen.getByPlaceholderText('Search items...');
    expect(searchInput).toBeInTheDocument();
  });

  it('handles search input changes', () => {
    const onSearch = vi.fn();
    
    renderWithChakra(
      <TableFilters
        searchQuery=""
        onSearch={onSearch}
      />
    );

    const searchInput = screen.getByPlaceholderText('Search...');
    fireEvent.change(searchInput, { target: { value: 'test query' } });
    
    expect(onSearch).toHaveBeenCalledWith('test query');
  });

  it('shows filters button when filterable is enabled', () => {
    renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /filters/i })).toBeInTheDocument();
  });

  it('toggles filter visibility when filters button is clicked', () => {
    renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={vi.fn()}
      />
    );

    const filtersButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filtersButton);

    // Should show filter controls
    expect(screen.getByText('Filter by status')).toBeInTheDocument();
    expect(screen.getByText('Filter by name')).toBeInTheDocument();
  });

  it('renders select filter correctly', () => {
    renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={vi.fn()}
      />
    );

    // Open filters
    const filtersButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filtersButton);

    // Check select filter options
    const selectFilter = screen.getByDisplayValue('');
    expect(selectFilter).toBeInTheDocument();
    
    // Should have select options
    fireEvent.click(selectFilter);
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });

  it('renders text filter correctly', () => {
    renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={vi.fn()}
      />
    );

    // Open filters
    const filtersButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filtersButton);

    // Check text filter
    const textFilter = screen.getByPlaceholderText('Filter by name');
    expect(textFilter).toBeInTheDocument();
    expect(textFilter).toHaveAttribute('type', 'text');
  });

  it('renders date filter correctly', () => {
    renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={vi.fn()}
      />
    );

    // Open filters
    const filtersButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filtersButton);

    // Check date filter
    const dateFilter = screen.getByPlaceholderText('Filter by created');
    expect(dateFilter).toBeInTheDocument();
    expect(dateFilter).toHaveAttribute('type', 'date');
  });

  it('handles filter changes correctly', () => {
    const onFilter = vi.fn();
    
    renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={onFilter}
      />
    );

    // Open filters
    const filtersButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filtersButton);

    // Change text filter
    const textFilter = screen.getByPlaceholderText('Filter by name');
    fireEvent.change(textFilter, { target: { value: 'John' } });

    expect(onFilter).toHaveBeenCalledWith([
      { key: 'status', value: '', type: 'select', options: mockFilterConfig[0].options },
      { key: 'name', value: 'John', type: 'text' },
      { key: 'created', value: '', type: 'date' }
    ]);
  });

  it('shows clear button when there are active filters or search', () => {
    renderWithChakra(
      <TableFilters
        searchQuery="test"
        onSearch={vi.fn()}
        onFilter={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
  });

  it('clears all filters and search when clear button is clicked', () => {
    const onFilter = vi.fn();
    const onSearch = vi.fn();
    
    renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={onFilter}
        searchQuery="test"
        onSearch={onSearch}
      />
    );

    const clearButton = screen.getByRole('button', { name: /clear/i });
    fireEvent.click(clearButton);

    expect(onSearch).toHaveBeenCalledWith('');
    expect(onFilter).toHaveBeenCalledWith([
      { key: 'status', value: '', type: 'select', options: mockFilterConfig[0].options },
      { key: 'name', value: '', type: 'text' },
      { key: 'created', value: '', type: 'date' }
    ]);
  });

  it('does not render when neither filterable nor onSearch is provided', () => {
    const { container } = renderWithChakra(
      <TableFilters />
    );

    expect(container.firstChild).toBeNull();
  });

  it('handles select filter changes', () => {
    const onFilter = vi.fn();
    
    renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={onFilter}
      />
    );

    // Open filters
    const filtersButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filtersButton);

    // Change select filter
    const selectFilter = screen.getByDisplayValue('');
    fireEvent.change(selectFilter, { target: { value: 'active' } });

    expect(onFilter).toHaveBeenCalledWith([
      { key: 'status', value: 'active', type: 'select', options: mockFilterConfig[0].options },
      { key: 'name', value: '', type: 'text' },
      { key: 'created', value: '', type: 'date' }
    ]);
  });

  it('shows search icon in search input', () => {
    renderWithChakra(
      <TableFilters
        searchQuery=""
        onSearch={vi.fn()}
      />
    );

    // Search icon should be present
    const searchInput = screen.getByPlaceholderText('Search...');
    expect(searchInput).toBeInTheDocument();
    
    // Icon should be in the DOM
    const iconContainer = searchInput.parentElement;
    expect(iconContainer?.querySelector('svg')).toBeInTheDocument();
  });

  it('maintains filter state properly', () => {
    const { rerender } = renderWithChakra(
      <TableFilters
        filterable={true}
        filterConfig={mockFilterConfig}
        onFilter={vi.fn()}
      />
    );

    // Open filters
    const filtersButton = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(filtersButton);

    // Filters should be visible
    expect(screen.getByPlaceholderText('Filter by name')).toBeInTheDocument();

    // Re-render with same props
    rerender(
      <ChakraProvider>
        <TableFilters
          filterable={true}
          filterConfig={mockFilterConfig}
          onFilter={vi.fn()}
        />
      </ChakraProvider>
    );

    // Filters should still be visible
    expect(screen.getByPlaceholderText('Filter by name')).toBeInTheDocument();
  });
});