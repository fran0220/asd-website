import {
  chakra,
  VStack,
  HStack,
  Heading,
  Text,
  Box,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Button,
  Badge,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  FormControl,
  FormLabel,
  Collapse,
  Wrap,
  WrapItem,
  Tag,
  useDisclosure
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback, useMemo } from "react";
import { FiSearch, FiFilter, FiX } from "react-icons/fi";
import { CourseGrid } from "./CourseGrid";
import type { Course } from "@/features/collaboration/types";

interface CourseFilter {
  searchQuery: string;
  priceRange: [number, number];
  tags: string[];
  sortBy: 'newest' | 'oldest' | 'price_low' | 'price_high' | 'duration_short' | 'duration_long';
}

interface ParentCourseViewProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  parentId: string;
  courses?: Course[];
  isLoading?: boolean;
  error?: Error | null;
  onViewDetails: (courseId: string) => void;
  onPurchaseIntent: (courseId: string) => void;
  pendingActions?: Set<string>;
}

const ParentCourseView: FC<ParentCourseViewProps> = (props) => {
  const {
    organizationId,
    parentId,
    courses = [],
    isLoading = false,
    error = null,
    onViewDetails,
    onPurchaseIntent,
    pendingActions = new Set(),
    ...rest
  } = props;

  const { isOpen: isFilterOpen, onToggle: toggleFilter } = useDisclosure();
  
  // Filter state
  const [filter, setFilter] = useState<CourseFilter>({
    searchQuery: '',
    priceRange: [0, 10000],
    tags: [],
    sortBy: 'newest'
  });

  // Get all available tags from courses
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    courses.forEach(course => {
      course.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [courses]);

  // Get price range from courses
  const priceRange = useMemo(() => {
    if (courses.length === 0) return { min: 0, max: 10000 };
    const prices = courses.map(c => c.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices)
    };
  }, [courses]);

  // Filter and sort courses
  const filteredAndSortedCourses = useMemo(() => {
    let filtered = courses.filter(course => {
      // Only show published courses to parents
      if (course.status !== 'published') return false;
      
      // Search query filter
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        const matchesTitle = course.title.toLowerCase().includes(query);
        const matchesDescription = course.description.toLowerCase().includes(query);
        const matchesInstructor = course.instructor.name.toLowerCase().includes(query);
        const matchesTags = course.tags.some(tag => tag.toLowerCase().includes(query));
        
        if (!matchesTitle && !matchesDescription && !matchesInstructor && !matchesTags) {
          return false;
        }
      }

      // Price range filter
      if (course.price < filter.priceRange[0] || course.price > filter.priceRange[1]) {
        return false;
      }

      // Tags filter
      if (filter.tags.length > 0) {
        const hasMatchingTag = filter.tags.some(tag => course.tags.includes(tag));
        if (!hasMatchingTag) return false;
      }

      return true;
    });

    // Sort courses
    filtered.sort((a, b) => {
      switch (filter.sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'price_low':
          return a.price - b.price;
        case 'price_high':
          return b.price - a.price;
        case 'duration_short':
          return a.duration - b.duration;
        case 'duration_long':
          return b.duration - a.duration;
        default:
          return 0;
      }
    });

    return filtered;
  }, [courses, filter]);

  // Filter handlers
  const updateFilter = useCallback((updates: Partial<CourseFilter>) => {
    setFilter(prev => ({ ...prev, ...updates }));
  }, []);

  const addTagFilter = useCallback((tag: string) => {
    if (!filter.tags.includes(tag)) {
      updateFilter({ tags: [...filter.tags, tag] });
    }
  }, [filter.tags, updateFilter]);

  const removeTagFilter = useCallback((tag: string) => {
    updateFilter({ tags: filter.tags.filter(t => t !== tag) });
  }, [filter.tags, updateFilter]);

  const clearFilters = useCallback(() => {
    setFilter({
      searchQuery: '',
      priceRange: [priceRange.min, priceRange.max],
      tags: [],
      sortBy: 'newest'
    });
  }, [priceRange]);

  const hasActiveFilters = useMemo(() => {
    return filter.searchQuery !== '' ||
           filter.tags.length > 0 ||
           filter.priceRange[0] !== priceRange.min ||
           filter.priceRange[1] !== priceRange.max ||
           filter.sortBy !== 'newest';
  }, [filter, priceRange]);

  const publishedCourses = courses.filter(c => c.status === 'published');

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Header */}
        <Box w="full">
          <VStack align="start" gap="2" mb="4">
            <Heading as="h3" size="md" fontWeight="600">
              课程浏览
            </Heading>
            <HStack gap="4">
              <Text fontSize="sm" color="gray.600">
                共 {publishedCourses.length} 门可选课程
              </Text>
              {filteredAndSortedCourses.length !== publishedCourses.length && (
                <Badge size="sm" variant="subtle" colorPalette="blue">
                  筛选后 {filteredAndSortedCourses.length} 门
                </Badge>
              )}
            </HStack>
          </VStack>

          {/* Search and Filter Controls */}
          <VStack gap="4" w="full">
            {/* Search and Sort */}
            <HStack gap="4" w="full">
              <InputGroup flex="1" maxW="400px">
                <InputLeftElement>
                  <FiSearch color="var(--chakra-colors-gray-400)" />
                </InputLeftElement>
                <Input
                  placeholder="搜索课程、讲师或标签..."
                  value={filter.searchQuery}
                  onChange={(e) => updateFilter({ searchQuery: e.target.value })}
                />
              </InputGroup>

              <Select
                value={filter.sortBy}
                onChange={(e) => updateFilter({ sortBy: e.target.value as CourseFilter['sortBy'] })}
                maxW="150px"
              >
                <option value="newest">最新发布</option>
                <option value="oldest">最早发布</option>
                <option value="price_low">价格从低到高</option>
                <option value="price_high">价格从高到低</option>
                <option value="duration_short">时长从短到长</option>
                <option value="duration_long">时长从长到短</option>
              </Select>

              <Button
                variant="outline"
                leftIcon={<FiFilter />}
                onClick={toggleFilter}
                size="md"
              >
                筛选
                {hasActiveFilters && (
                  <Badge size="xs" colorPalette="blue" ml="2">
                    {filter.tags.length + (filter.searchQuery ? 1 : 0)}
                  </Badge>
                )}
              </Button>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="md"
                  leftIcon={<FiX />}
                  onClick={clearFilters}
                  color="gray.600"
                >
                  清除
                </Button>
              )}
            </HStack>

            {/* Advanced Filter Panel */}
            <Collapse in={isFilterOpen}>
              <Box
                p="6"
                border="1px solid"
                borderColor="gray.200"
                rounded="md"
                bg="gray.50"
                w="full"
              >
                <VStack gap="6" align="stretch">
                  {/* Price Range */}
                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="600" mb="3">
                      价格范围: ¥{filter.priceRange[0]} - ¥{filter.priceRange[1]}
                    </FormLabel>
                    <RangeSlider
                      value={filter.priceRange}
                      onChange={(value) => updateFilter({ priceRange: value as [number, number] })}
                      min={priceRange.min}
                      max={priceRange.max}
                      step={50}
                    >
                      <RangeSliderTrack>
                        <RangeSliderFilledTrack />
                      </RangeSliderTrack>
                      <RangeSliderThumb index={0} />
                      <RangeSliderThumb index={1} />
                    </RangeSlider>
                    <HStack justify="space-between" mt="2" fontSize="xs" color="gray.500">
                      <Text>¥{priceRange.min}</Text>
                      <Text>¥{priceRange.max}</Text>
                    </HStack>
                  </FormControl>

                  {/* Tag Filter */}
                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="600" mb="3">
                      课程标签
                    </FormLabel>
                    <VStack gap="3" align="stretch">
                      {/* Selected Tags */}
                      {filter.tags.length > 0 && (
                        <Box>
                          <Text fontSize="xs" color="gray.600" mb="2">已选标签:</Text>
                          <Wrap gap="2">
                            {filter.tags.map((tag) => (
                              <WrapItem key={tag}>
                                <Tag size="sm" variant="solid" colorPalette="blue">
                                  {tag}
                                  <button onClick={() => removeTagFilter(tag)}>×</button>
                                </Tag>
                              </WrapItem>
                            ))}
                          </Wrap>
                        </Box>
                      )}

                      {/* Available Tags */}
                      {availableTags.length > 0 && (
                        <Box>
                          <Text fontSize="xs" color="gray.600" mb="2">可选标签:</Text>
                          <Wrap gap="2">
                            {availableTags
                              .filter(tag => !filter.tags.includes(tag))
                              .map((tag) => (
                              <WrapItem key={tag}>
                                <Tag
                                  size="sm"
                                  variant="outline"
                                  cursor="pointer"
                                  onClick={() => addTagFilter(tag)}
                                  _hover={{ bg: 'blue.50' }}
                                >
                                  {tag}
                                </Tag>
                              </WrapItem>
                            ))}
                          </Wrap>
                        </Box>
                      )}
                    </VStack>
                  </FormControl>
                </VStack>
              </Box>
            </Collapse>
          </VStack>
        </Box>

        {/* Course Grid */}
        <Box w="full">
          <CourseGrid
            courses={filteredAndSortedCourses}
            userRole="parent"
            currentUserId={parentId}
            isLoading={isLoading}
            error={error}
            onViewDetails={onViewDetails}
            onPurchaseIntent={onPurchaseIntent}
            pendingActions={pendingActions}
            emptyTitle={hasActiveFilters ? "没有符合条件的课程" : "暂无可用课程"}
            emptyDescription={hasActiveFilters 
              ? "尝试调整筛选条件来找到您想要的课程"
              : "组织内暂时没有发布的课程，请等待专业人员发布课程后再来浏览"
            }
          />
        </Box>
      </VStack>
    </chakra.div>
  );
};

export { ParentCourseView };