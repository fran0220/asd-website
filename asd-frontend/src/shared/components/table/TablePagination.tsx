/**
 * Table Pagination Component
 * Pagination controls and info for tables
 */

import {
  Flex,
  Button,
  Text,
  HStack,
  Select,
} from "@chakra-ui/react";
import type { FC } from "react";

export interface PaginationConfig {
  page: number;
  limit: number;
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface TablePaginationProps {
  pagination?: PaginationConfig;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  showPageSizeSelector?: boolean;
  pageSizeOptions?: number[];
}

const TablePagination: FC<TablePaginationProps> = ({
  pagination,
  onPageChange,
  onLimitChange,
  showPageSizeSelector = true,
  pageSizeOptions = [10, 25, 50, 100],
}) => {
  if (!pagination || !onPageChange) return null;

  const { page, limit, total, hasNext, hasPrev } = pagination;
  const totalPages = Math.ceil(total / limit);
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <Flex justify="space-between" align="center" mt={4} wrap="wrap" gap={4}>
      {/* Items info */}
      <Text fontSize="sm" color="gray.600">
        Showing {startItem}-{endItem} of {total} results
      </Text>
      
      {/* Pagination controls */}
      <HStack>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasPrev}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        
        {/* Page numbers */}
        {totalPages <= 7 ? (
          // Show all pages if 7 or fewer
          Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <Button
              key={pageNum}
              variant={pageNum === page ? "solid" : "outline"}
              size="sm"
              onClick={() => onPageChange(pageNum)}
            >
              {pageNum}
            </Button>
          ))
        ) : (
          // Show truncated pagination for more than 7 pages
          <>
            {page > 3 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(1)}
                >
                  1
                </Button>
                {page > 4 && <Text>...</Text>}
              </>
            )}
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              if (pageNum > totalPages) return null;
              return (
                <Button
                  key={pageNum}
                  variant={pageNum === page ? "solid" : "outline"}
                  size="sm"
                  onClick={() => onPageChange(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
            
            {page < totalPages - 2 && (
              <>
                {page < totalPages - 3 && <Text>...</Text>}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(totalPages)}
                >
                  {totalPages}
                </Button>
              </>
            )}
          </>
        )}
        
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNext}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </HStack>
      
      {/* Page size selector */}
      {showPageSizeSelector && onLimitChange && (
        <HStack>
          <Text fontSize="sm">Show:</Text>
          <Select
            size="sm"
            value={limit}
            onChange={(e) => onLimitChange(parseInt(e.target.value))}
            w="auto"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </HStack>
      )}
    </Flex>
  );
};

export default TablePagination;