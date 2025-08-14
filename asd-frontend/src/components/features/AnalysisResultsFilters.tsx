import { chakra, HStack, VStack, Input, InputGroup, NativeSelect } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaSearch } from "react-icons/fa";
import type { AnalysisResultItem } from "@/services/analysisResultsService";

interface FilterState {
  searchQuery: string;
  typeFilter: string;
  childFilter: string;
  riskFilter: string;
  dateFrom?: string;
  dateTo?: string;
}

interface AnalysisResultsFiltersProps extends HTMLChakraProps<"div"> {
  filters: FilterState;
  results: AnalysisResultItem[];
  onFiltersChange: (filters: Partial<FilterState>) => void;
}

const AnalysisResultsFilters: FC<AnalysisResultsFiltersProps> = ({ 
  filters, 
  results, 
  onFiltersChange, 
  ...rest 
}) => {
  // Get unique children for filter options from results
  const childrenOptions = results.reduce((unique: Array<{id: string, name: string}>, item) => {
    if (!unique.find(child => child.id === item.childProfile.id)) {
      unique.push(item.childProfile);
    }
    return unique;
  }, []);

  return (
    <chakra.div mb="6" {...rest}>
      <VStack gap="4">
        <InputGroup maxW="400px">
          <InputGroup startElement={<FaSearch />}>
            <Input
              placeholder="搜索分析报告..."
              value={filters.searchQuery}
              onChange={(e) => onFiltersChange({ searchQuery: e.target.value })}
            />
          </InputGroup>
        </InputGroup>

        <HStack gap="4" wrap="wrap" justify="center">
          <NativeSelect.Root size="sm" width="150px">
            <NativeSelect.Field
              value={filters.typeFilter}
              onChange={(e) => onFiltersChange({ typeFilter: e.target.value })}
            >
              <option value="all">所有类型</option>
              <option value="scale">量表测评</option>
              <option value="multimodal">多模态分析</option>
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>

          <NativeSelect.Root size="sm" width="150px">
            <NativeSelect.Field
              value={filters.childFilter}
              onChange={(e) => onFiltersChange({ childFilter: e.target.value })}
            >
              <option value="all">所有儿童</option>
              {childrenOptions.map(child => (
                <option key={child.id} value={child.id}>{child.name}</option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>

          <NativeSelect.Root size="sm" width="150px">
            <NativeSelect.Field
              value={filters.riskFilter}
              onChange={(e) => onFiltersChange({ riskFilter: e.target.value })}
            >
              <option value="all">所有风险等级</option>
              <option value="low">低风险</option>
              <option value="moderate">中等风险</option>
              <option value="high">高风险</option>
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </HStack>
      </VStack>
    </chakra.div>
  );
};

export { AnalysisResultsFilters };