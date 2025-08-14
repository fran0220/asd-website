import { chakra, Box, Button, HStack, VStack, Collapsible, Spinner } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import type { FilterParams, UserRole } from "../types";
import { SpecialtyFilter } from "./filters/SpecialtyFilter";
import { ServiceTypeFilter } from "./filters/ServiceTypeFilter";
import { RangeFilter } from "./filters/RangeFilter";
import { LocationFilter } from "./filters/LocationFilter";
import { UrgencyFilter } from "./filters/UrgencyFilter";

interface FilterControlsProps extends HTMLChakraProps<"div"> {
  userRole: UserRole;
  onFiltersChange: (filters: FilterParams) => void;
  initialFilters?: FilterParams;
  isSearching?: boolean;
}

const FilterControls: FC<FilterControlsProps> = (props) => {
  const { userRole, onFiltersChange, initialFilters = {}, isSearching = false, ...rest } = props;
  const [isOpen, setIsOpen] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<FilterParams>(initialFilters);

  const handleFilterChange = (newFilters: Partial<FilterParams>) => {
    const updatedFilters = { ...currentFilters, ...newFilters };
    setCurrentFilters(updatedFilters);
    onFiltersChange(updatedFilters);
  };

  const handleClearFilters = () => {
    const clearedFilters: FilterParams = {};
    setCurrentFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  return (
    <chakra.div {...rest}>
      <Box borderWidth="1px" borderColor="gray.200" borderRadius="lg" bg="white">
        {/* Filter Header */}
        <HStack justify="space-between" p="4" borderBottomWidth="1px" borderBottomColor="gray.200">
          <HStack gap="2">
            <chakra.h3 fontWeight="semibold" fontSize="lg">筛选条件</chakra.h3>
            {isSearching && (
              <HStack gap="1">
                <Spinner size="xs" color="brand.500" />
                <chakra.span fontSize="xs" color="gray.500">搜索中...</chakra.span>
              </HStack>
            )}
          </HStack>
          <HStack gap="2">
            <Button
              variant="ghost" 
              size="sm"
              onClick={handleClearFilters}
              disabled={Object.keys(currentFilters).length === 0}
            >
              清除筛选
            </Button>
            <Button
              variant="outline"
              size="sm" 
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? '收起' : '展开'}筛选
            </Button>
          </HStack>
        </HStack>

        {/* Filter Content */}
        <Collapsible.Root open={isOpen}>
          <Collapsible.Content>
            <VStack gap="6" p="6" align="stretch">
              {/* Filter content will be added by child components */}
              {userRole === 'parent' && (
                <VStack gap="4" align="stretch">
                  <SpecialtyFilter
                    label="专业领域"
                    value={currentFilters.specialties}
                    onChange={(value) => handleFilterChange({ specialties: value })}
                  />
                  
                  <ServiceTypeFilter
                    label="服务方式"
                    value={currentFilters.serviceType}
                    onChange={(value) => handleFilterChange({ serviceType: value })}
                  />
                  
                  <RangeFilter
                    label="时薪范围"
                    min={50}
                    max={500}
                    step={10}
                    value={currentFilters.hourlyRateRange || [50, 500]}
                    onChange={(value) => handleFilterChange({ hourlyRateRange: value })}
                    formatValue={(value) => `¥${value}`}
                  />
                  
                  <LocationFilter
                    label="地理位置"
                    value={currentFilters.location}
                    onChange={(value) => handleFilterChange({ location: value || undefined })}
                    placeholder="选择地理位置"
                  />
                </VStack>
              )}

              {userRole === 'professional' && (
                <VStack gap="4" align="stretch">
                  <UrgencyFilter
                    label="需求紧急度"
                    value={currentFilters.urgency}
                    onChange={(value) => handleFilterChange({ urgency: value })}
                    placeholder="选择紧急程度"
                  />
                  
                  <RangeFilter
                    label="预算范围"
                    min={100}
                    max={2000}
                    step={50}
                    value={currentFilters.budgetRange || [100, 2000]}
                    onChange={(value) => handleFilterChange({ budgetRange: value })}
                    formatValue={(value) => `¥${value}`}
                  />
                  
                  <LocationFilter
                    label="地理位置"
                    value={currentFilters.location}
                    onChange={(value) => handleFilterChange({ location: value || undefined })}
                    placeholder="选择地理位置"
                  />
                </VStack>
              )}
            </VStack>
          </Collapsible.Content>
        </Collapsible.Root>
      </Box>
    </chakra.div>
  );
};

export { FilterControls };