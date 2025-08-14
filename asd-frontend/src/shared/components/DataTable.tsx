/**
 * DataTable Component
 * Complete data table with filtering, sorting, and pagination
 */

import { Box } from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";

import TableCore, { type ColumnDefinition, type SortConfig } from './table/TableCore';
import TableFilters, { type FilterConfig } from './table/TableFilters';
import TablePagination, { type PaginationConfig } from './table/TablePagination';

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDefinition<T>[];
  isLoading?: boolean;
  emptyMessage?: string;
  
  // Sorting
  sortable?: boolean;
  sortConfig?: SortConfig;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  
  // Filtering
  filterable?: boolean;
  filterConfig?: FilterConfig[];
  onFilter?: (filters: FilterConfig[]) => void;
  
  // Pagination
  pagination?: PaginationConfig;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  
  // Selection
  selectable?: boolean;
  selectedItems?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  getItemId?: (item: T) => string;
  
  // Styling
  variant?: 'simple' | 'striped' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  density?: 'compact' | 'normal' | 'comfortable';
  
  // Search
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
}

/**
 * DataTable Component
 */
function DataTable<T>({ 
  data,
  columns,
  isLoading = false,
  emptyMessage = "No data available",
  
  sortable = false,
  sortConfig,
  onSort,
  
  filterable = false,
  filterConfig = [],
  onFilter,
  
  pagination,
  onPageChange,
  onLimitChange,
  
  selectable = false,
  selectedItems = [],
  onSelectionChange,
  getItemId,
  
  variant = 'simple',
  size = 'md',
  density = 'normal',
  
  searchable = false,
  searchPlaceholder = "Search...",
  onSearch,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  return (
    <Box>
      {/* Filters and Search */}
      <TableFilters
        filterable={filterable}
        filterConfig={filterConfig}
        onFilter={onFilter}
        searchQuery={searchQuery}
        onSearch={searchable ? handleSearch : undefined}
        searchPlaceholder={searchPlaceholder}
      />
      
      {/* Main Table */}
      <TableCore
        data={data}
        columns={columns}
        isLoading={isLoading}
        emptyMessage={emptyMessage}
        sortable={sortable}
        sortConfig={sortConfig}
        onSort={onSort}
        selectable={selectable}
        selectedItems={selectedItems}
        onSelectionChange={onSelectionChange}
        getItemId={getItemId}
        variant={variant}
        size={size}
        density={density}
      />
      
      {/* Pagination */}
      <TablePagination
        pagination={pagination}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    </Box>
  );
}

// Re-export types for convenience
export type { ColumnDefinition, SortConfig, FilterConfig, PaginationConfig };

export default DataTable;