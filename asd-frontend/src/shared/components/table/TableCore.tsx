/**
 * Table Core Component
 * Basic table structure and rendering
 */

import {
  Table,
  Box,
  Text,
  Skeleton,
  Flex,
  Icon,
} from "@chakra-ui/react";
import type { FC, ReactNode } from "react";
import { FiChevronUp, FiChevronDown } from "react-icons/fi";

export interface ColumnDefinition<T> {
  key: keyof T | string;
  header: string;
  width?: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, item: T, index: number) => ReactNode;
  align?: 'left' | 'center' | 'right';
}

export interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

interface TableCoreProps<T> {
  data: T[];
  columns: ColumnDefinition<T>[];
  isLoading?: boolean;
  emptyMessage?: string;
  
  // Sorting
  sortable?: boolean;
  sortConfig?: SortConfig;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  
  // Selection
  selectable?: boolean;
  selectedItems?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  getItemId?: (item: T) => string;
  
  // Styling
  variant?: 'simple' | 'striped' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  density?: 'compact' | 'normal' | 'comfortable';
}

/**
 * TableCore Component
 */
function TableCore<T>({ 
  data,
  columns,
  isLoading = false,
  emptyMessage = "No data available",
  
  sortable = false,
  sortConfig,
  onSort,
  
  selectable = false,
  selectedItems = [],
  onSelectionChange,
  getItemId,
  
  variant = 'simple',
  size = 'md',
  density = 'normal',
}: TableCoreProps<T>) {

  // Handle sorting
  const handleSort = (key: string) => {
    if (!sortable || !onSort) return;
    
    const direction = sortConfig?.key === key && sortConfig.direction === 'asc' 
      ? 'desc' 
      : 'asc';
    
    onSort(key, direction);
  };

  // Handle selection
  const handleItemSelect = (itemId: string, selected: boolean) => {
    if (!selectable || !onSelectionChange) return;
    
    const newSelection = selected
      ? [...selectedItems, itemId]
      : selectedItems.filter(id => id !== itemId);
      
    onSelectionChange(newSelection);
  };

  const handleSelectAll = (selected: boolean) => {
    if (!selectable || !onSelectionChange || !getItemId) return;
    
    const newSelection = selected
      ? data.map(item => getItemId(item))
      : [];
      
    onSelectionChange(newSelection);
  };

  // Render table header
  const renderHeader = () => (
    <Table.Header>
      <Table.Row>
        {selectable && (
          <Table.ColumnHeader width="50px">
            <input
              type="checkbox"
              checked={selectedItems.length === data.length && data.length > 0}
              onChange={(e) => handleSelectAll(e.target.checked)}
            />
          </Table.ColumnHeader>
        )}
        {columns.map((column) => (
          <Table.ColumnHeader 
            key={column.key as string}
            width={column.width}
            textAlign={column.align || 'left'}
            cursor={column.sortable && sortable ? 'pointer' : 'default'}
            onClick={() => column.sortable && handleSort(column.key as string)}
          >
            <Flex align="center" gap={2}>
              <Text>{column.header}</Text>
              {column.sortable && sortable && sortConfig?.key === column.key && (
                <Icon>
                  {sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />}
                </Icon>
              )}
            </Flex>
          </Table.ColumnHeader>
        ))}
      </Table.Row>
    </Table.Header>
  );

  // Render table body
  const renderBody = () => {
    if (isLoading) {
      return (
        <Table.Body>
          {Array.from({ length: 5 }).map((_, index) => (
            <Table.Row key={index}>
              {selectable && (
                <Table.Cell>
                  <Skeleton height="20px" width="20px" />
                </Table.Cell>
              )}
              {columns.map((column) => (
                <Table.Cell key={column.key as string}>
                  <Skeleton height="20px" />
                </Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      );
    }

    if (data.length === 0) {
      return (
        <Table.Body>
          <Table.Row>
            <Table.Cell colSpan={columns.length + (selectable ? 1 : 0)}>
              <Box textAlign="center" py={8}>
                <Text color="gray.500">{emptyMessage}</Text>
              </Box>
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      );
    }

    return (
      <Table.Body>
        {data.map((item, index) => {
          const itemId = getItemId ? getItemId(item) : index.toString();
          const isSelected = selectedItems.includes(itemId);

          return (
            <Table.Row key={itemId} bg={isSelected ? 'blue.50' : undefined}>
              {selectable && (
                <Table.Cell>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => handleItemSelect(itemId, e.target.checked)}
                  />
                </Table.Cell>
              )}
              {columns.map((column) => {
                const value = (item as any)[column.key];
                const content = column.render 
                  ? column.render(value, item, index)
                  : value?.toString() || '';

                return (
                  <Table.Cell 
                    key={column.key as string}
                    textAlign={column.align || 'left'}
                  >
                    {content}
                  </Table.Cell>
                );
              })}
            </Table.Row>
          );
        })}
      </Table.Body>
    );
  };

  return (
    <Table.Root variant={variant} size={size}>
      {renderHeader()}
      {renderBody()}
    </Table.Root>
  );
}

export default TableCore;