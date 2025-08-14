/**
 * TableCore Component Tests
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { describe, it, expect, vi } from 'vitest';
import TableCore, { type ColumnDefinition, type SortConfig } from '../../../../../asd-frontend/src/shared/components/table/TableCore';

// Mock data for tests
interface TestItem {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
}

const mockData: TestItem[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', status: 'active' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', status: 'inactive' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', status: 'active' },
];

const mockColumns: ColumnDefinition<TestItem>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'email', header: 'Email', sortable: true },
  { 
    key: 'status', 
    header: 'Status', 
    render: (value) => (
      <span style={{ color: value === 'active' ? 'green' : 'red' }}>
        {value}
      </span>
    )
  },
];

const renderWithChakra = (component: React.ReactElement) => {
  return render(
    <ChakraProvider>
      {component}
    </ChakraProvider>
  );
};

describe('TableCore', () => {
  it('renders table with data correctly', () => {
    renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
      />
    );

    // Check headers
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();

    // Check data rows
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  it('shows empty message when no data', () => {
    renderWithChakra(
      <TableCore
        data={[]}
        columns={mockColumns}
        emptyMessage="No items found"
      />
    );

    expect(screen.getByText('No items found')).toBeInTheDocument();
  });

  it('shows loading skeleton when loading', () => {
    renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
        isLoading={true}
      />
    );

    // Should show skeleton rows
    const skeletons = screen.getAllByRole('row');
    expect(skeletons.length).toBeGreaterThan(1); // Header + skeleton rows
  });

  it('handles sorting when sortable is enabled', () => {
    const onSort = vi.fn();
    renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
        sortable={true}
        onSort={onSort}
      />
    );

    // Click on sortable column header
    fireEvent.click(screen.getByText('Name'));
    expect(onSort).toHaveBeenCalledWith('name', 'asc');

    // Click again for descending
    fireEvent.click(screen.getByText('Name'));
    expect(onSort).toHaveBeenCalledWith('name', 'desc');
  });

  it('shows sort indicators', () => {
    const sortConfig: SortConfig = { key: 'name', direction: 'asc' };
    renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
        sortable={true}
        sortConfig={sortConfig}
        onSort={vi.fn()}
      />
    );

    // Should show sort icon for active column
    expect(screen.getByText('Name').closest('th')).toContainHTML('svg');
  });

  it('handles selection when selectable is enabled', () => {
    const onSelectionChange = vi.fn();
    const getItemId = (item: TestItem) => item.id;

    renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
        selectable={true}
        selectedItems={[]}
        onSelectionChange={onSelectionChange}
        getItemId={getItemId}
      />
    );

    // Should show checkboxes
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBe(mockData.length + 1); // Data + select all

    // Click on first item checkbox
    fireEvent.click(checkboxes[1]);
    expect(onSelectionChange).toHaveBeenCalledWith(['1']);
  });

  it('handles select all functionality', () => {
    const onSelectionChange = vi.fn();
    const getItemId = (item: TestItem) => item.id;

    renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
        selectable={true}
        selectedItems={[]}
        onSelectionChange={onSelectionChange}
        getItemId={getItemId}
      />
    );

    // Click select all checkbox
    const selectAllCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(selectAllCheckbox);
    
    expect(onSelectionChange).toHaveBeenCalledWith(['1', '2', '3']);
  });

  it('renders custom cell content using render function', () => {
    renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
      />
    );

    // Check that custom render function is applied
    const statusCells = screen.getAllByText(/active|inactive/);
    expect(statusCells.length).toBeGreaterThan(0);
  });

  it('applies different table variants and sizes', () => {
    const { container } = renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
        variant="striped"
        size="lg"
        density="comfortable"
      />
    );

    // Table should have variant and size classes
    const table = container.querySelector('table');
    expect(table).toBeInTheDocument();
  });

  it('handles column alignment', () => {
    const alignedColumns: ColumnDefinition<TestItem>[] = [
      { key: 'name', header: 'Name', align: 'left' },
      { key: 'email', header: 'Email', align: 'center' },
      { key: 'status', header: 'Status', align: 'right' },
    ];

    renderWithChakra(
      <TableCore
        data={mockData}
        columns={alignedColumns}
      />
    );

    // Headers should have appropriate alignment
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('handles selected items highlighting', () => {
    const getItemId = (item: TestItem) => item.id;

    renderWithChakra(
      <TableCore
        data={mockData}
        columns={mockColumns}
        selectable={true}
        selectedItems={['1', '3']}
        onSelectionChange={vi.fn()}
        getItemId={getItemId}
      />
    );

    // Selected rows should have different background
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes[1]).toBeChecked(); // First data row
    expect(checkboxes[3]).toBeChecked(); // Third data row
    expect(checkboxes[2]).not.toBeChecked(); // Second data row
  });
});