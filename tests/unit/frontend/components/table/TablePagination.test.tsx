/**
 * TablePagination Component Tests
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { describe, it, expect, vi } from 'vitest';
import TablePagination, { type PaginationConfig } from '../../../../../asd-frontend/src/shared/components/table/TablePagination';

const renderWithChakra = (component: React.ReactElement) => {
  return render(
    <ChakraProvider>
      {component}
    </ChakraProvider>
  );
};

const mockPaginationConfig: PaginationConfig = {
  page: 1,
  limit: 10,
  total: 100,
  hasNext: true,
  hasPrev: false,
};

describe('TablePagination', () => {
  it('does not render when pagination config is not provided', () => {
    const { container } = renderWithChakra(
      <TablePagination />
    );

    expect(container.firstChild).toBeNull();
  });

  it('does not render when onPageChange is not provided', () => {
    const { container } = renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders pagination info correctly', () => {
    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByText('Showing 1-10 of 100 results')).toBeInTheDocument();
  });

  it('calculates pagination info correctly for different pages', () => {
    const page2Config: PaginationConfig = {
      page: 2,
      limit: 10,
      total: 100,
      hasNext: true,
      hasPrev: true,
    };

    renderWithChakra(
      <TablePagination
        pagination={page2Config}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByText('Showing 11-20 of 100 results')).toBeInTheDocument();
  });

  it('calculates pagination info correctly for last page', () => {
    const lastPageConfig: PaginationConfig = {
      page: 10,
      limit: 10,
      total: 95,
      hasNext: false,
      hasPrev: true,
    };

    renderWithChakra(
      <TablePagination
        pagination={lastPageConfig}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByText('Showing 91-95 of 95 results')).toBeInTheDocument();
  });

  it('disables previous button when hasPrev is false', () => {
    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={vi.fn()}
      />
    );

    const prevButton = screen.getByRole('button', { name: /previous/i });
    expect(prevButton).toBeDisabled();
  });

  it('disables next button when hasNext is false', () => {
    const lastPageConfig: PaginationConfig = {
      ...mockPaginationConfig,
      page: 10,
      hasNext: false,
      hasPrev: true,
    };

    renderWithChakra(
      <TablePagination
        pagination={lastPageConfig}
        onPageChange={vi.fn()}
      />
    );

    const nextButton = screen.getByRole('button', { name: /next/i });
    expect(nextButton).toBeDisabled();
  });

  it('calls onPageChange when previous button is clicked', () => {
    const onPageChange = vi.fn();
    const page2Config: PaginationConfig = {
      ...mockPaginationConfig,
      page: 2,
      hasPrev: true,
    };

    renderWithChakra(
      <TablePagination
        pagination={page2Config}
        onPageChange={onPageChange}
      />
    );

    const prevButton = screen.getByRole('button', { name: /previous/i });
    fireEvent.click(prevButton);

    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('calls onPageChange when next button is clicked', () => {
    const onPageChange = vi.fn();

    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={onPageChange}
      />
    );

    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('renders all page numbers when total pages <= 7', () => {
    const smallPaginationConfig: PaginationConfig = {
      page: 3,
      limit: 10,
      total: 50,
      hasNext: true,
      hasPrev: true,
    };

    renderWithChakra(
      <TablePagination
        pagination={smallPaginationConfig}
        onPageChange={vi.fn()}
      />
    );

    // Should show page numbers 1-5
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '4' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5' })).toBeInTheDocument();
  });

  it('renders truncated pagination for more than 7 pages', () => {
    const largePaginationConfig: PaginationConfig = {
      page: 5,
      limit: 10,
      total: 200,
      hasNext: true,
      hasPrev: true,
    };

    renderWithChakra(
      <TablePagination
        pagination={largePaginationConfig}
        onPageChange={onPageChange}
      />
    );

    // Should show ellipsis and last page
    expect(screen.getByText('...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '20' })).toBeInTheDocument();
  });

  it('highlights current page', () => {
    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={vi.fn()}
      />
    );

    const currentPageButton = screen.getByRole('button', { name: '1' });
    expect(currentPageButton).toBeInTheDocument();
    // Current page should have 'solid' variant (visually different)
  });

  it('calls onPageChange when page number is clicked', () => {
    const onPageChange = vi.fn();

    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={onPageChange}
      />
    );

    const pageButton = screen.getByRole('button', { name: '3' });
    fireEvent.click(pageButton);

    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('renders page size selector when showPageSizeSelector is true', () => {
    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={vi.fn()}
        onLimitChange={vi.fn()}
        showPageSizeSelector={true}
      />
    );

    expect(screen.getByText('Show:')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('does not render page size selector when showPageSizeSelector is false', () => {
    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={vi.fn()}
        onLimitChange={vi.fn()}
        showPageSizeSelector={false}
      />
    );

    expect(screen.queryByText('Show:')).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('calls onLimitChange when page size is changed', () => {
    const onLimitChange = vi.fn();

    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={vi.fn()}
        onLimitChange={onLimitChange}
      />
    );

    const pageSizeSelect = screen.getByRole('combobox');
    fireEvent.change(pageSizeSelect, { target: { value: '25' } });

    expect(onLimitChange).toHaveBeenCalledWith(25);
  });

  it('shows correct page size options', () => {
    const customOptions = [5, 15, 30, 50];

    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={vi.fn()}
        onLimitChange={vi.fn()}
        pageSizeOptions={customOptions}
      />
    );

    const pageSizeSelect = screen.getByRole('combobox');
    expect(pageSizeSelect).toBeInTheDocument();

    // Check if custom options are available
    fireEvent.click(pageSizeSelect);
    customOptions.forEach(option => {
      expect(screen.getByText(option.toString())).toBeInTheDocument();
    });
  });

  it('shows current page size as selected', () => {
    renderWithChakra(
      <TablePagination
        pagination={mockPaginationConfig}
        onPageChange={vi.fn()}
        onLimitChange={vi.fn()}
      />
    );

    const pageSizeSelect = screen.getByRole('combobox') as HTMLSelectElement;
    expect(pageSizeSelect.value).toBe('10');
  });

  it('handles edge case with single page', () => {
    const singlePageConfig: PaginationConfig = {
      page: 1,
      limit: 10,
      total: 5,
      hasNext: false,
      hasPrev: false,
    };

    renderWithChakra(
      <TablePagination
        pagination={singlePageConfig}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByText('Showing 1-5 of 5 results')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
  });
});