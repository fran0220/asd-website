/**
 * Table Filters Component
 * Search and filtering functionality for tables
 */

import {
  Box,
  Input,
  Button,
  HStack,
  VStack,
  Select,
  Icon,
} from "@chakra-ui/react";
import type { FC } from "react";
import { FiSearch, FiFilter } from "react-icons/fi";
import { useState } from "react";

export interface FilterConfig {
  key: string;
  value: string;
  type?: 'text' | 'select' | 'date';
  options?: { label: string; value: string }[];
}

interface TableFiltersProps {
  filterable?: boolean;
  filterConfig?: FilterConfig[];
  onFilter?: (filters: FilterConfig[]) => void;
  searchQuery?: string;
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
}

const TableFilters: FC<TableFiltersProps> = ({
  filterable = false,
  filterConfig = [],
  onFilter,
  searchQuery = '',
  onSearch,
  searchPlaceholder = "Search...",
}) => {
  const [localFilters, setLocalFilters] = useState<FilterConfig[]>(filterConfig);
  const [showFilters, setShowFilters] = useState(false);

  // Handle search
  const handleSearch = (query: string) => {
    onSearch?.(query);
  };

  // Handle filter change
  const handleFilterChange = (key: string, value: string) => {
    const updatedFilters = localFilters.map(filter =>
      filter.key === key ? { ...filter, value } : filter
    );
    setLocalFilters(updatedFilters);
    onFilter?.(updatedFilters);
  };

  // Clear all filters
  const clearFilters = () => {
    const clearedFilters = localFilters.map(filter => ({ ...filter, value: '' }));
    setLocalFilters(clearedFilters);
    onFilter?.(clearedFilters);
    onSearch?.('');
  };

  if (!filterable && !onSearch) return null;

  return (
    <Box mb={4}>
      <VStack align="stretch" gap={3}>
        {/* Search and Filter Toggle */}
        <HStack>
          {onSearch && (
            <Box position="relative" flex={1}>
              <Input
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                paddingLeft={10}
              />
              <Icon position="absolute" left={3} top={3} color="gray.400">
                <FiSearch />
              </Icon>
            </Box>
          )}
          
          {filterable && localFilters.length > 0 && (
            <Button 
              variant="outline" 
              leftIcon={<FiFilter />}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filters
            </Button>
          )}
          
          {/* Clear filters button */}
          {(searchQuery || localFilters.some(f => f.value)) && (
            <Button variant="ghost" onClick={clearFilters}>
              Clear
            </Button>
          )}
        </HStack>

        {/* Filter Controls */}
        {filterable && showFilters && localFilters.length > 0 && (
          <HStack wrap="wrap" gap={3}>
            {localFilters.map((filter) => (
              <Box key={filter.key} minW="200px">
                {filter.type === 'select' ? (
                  <Select
                    placeholder={`Filter by ${filter.key}`}
                    value={filter.value}
                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                  >
                    {filter.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    placeholder={`Filter by ${filter.key}`}
                    value={filter.value}
                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                    type={filter.type || 'text'}
                  />
                )}
              </Box>
            ))}
          </HStack>
        )}
      </VStack>
    </Box>
  );
};

export default TableFilters;