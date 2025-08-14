import {
  chakra,
  VStack,
  HStack,
  Heading,
  Text,
  Box,
  Button,
  SimpleGrid,
  Spinner,
  Alert,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  Input,
  InputGroup,
  InputLeftElement,
  Select
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { FiPlus, FiSearch, FiFilter, FiBookOpen, FiHeart } from "react-icons/fi";
import type { Course } from "@/features/collaboration/types";

interface ProfessionalCourseViewProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  instructorId: string;
  courses?: Course[];
  isLoading?: boolean;
  error?: Error | null;
  onCreateCourse: () => void;
  onEditCourse: (courseId: string) => void;
  onTogglePublish: (courseId: string, published: boolean) => void;
  onViewIntents: (courseId: string) => void;
}

const ProfessionalCourseView: FC<ProfessionalCourseViewProps> = (props) => {
  const {
    organizationId,
    instructorId,
    courses = [],
    isLoading = false,
    error = null,
    onCreateCourse,
    onEditCourse,
    onTogglePublish,
    onViewIntents,
    ...rest
  } = props;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all');

  // Filter courses based on search and status
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const draftCourses = courses.filter(c => c.status === 'draft');
  const publishedCourses = courses.filter(c => c.status === 'published');

  // Loading state
  if (isLoading) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="12">
          <VStack gap="4">
            <Spinner size="lg" color="blue.500" />
            <Text color="gray.500">加载课程数据...</Text>
          </VStack>
        </Box>
      </chakra.div>
    );
  }

  // Error state
  if (error) {
    return (
      <chakra.div {...rest}>
        <Alert status="error" variant="subtle" rounded="md">
          <VStack align="start" gap="1">
            <Text fontWeight="600">加载失败</Text>
            <Text fontSize="sm">
              {error.message || '无法加载课程数据，请稍后重试'}
            </Text>
          </VStack>
        </Alert>
      </chakra.div>
    );
  }

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Header with Stats */}
        <Box w="full">
          <HStack justify="space-between" align="start" mb="4">
            <VStack align="start" gap="1">
              <Heading as="h3" size="md" fontWeight="600">
                我的课程管理
              </Heading>
              <HStack gap="4">
                <Text fontSize="sm" color="gray.600">
                  共 {courses.length} 门课程
                </Text>
                <HStack gap="2">
                  <Badge size="sm" variant="subtle" colorPalette="orange">
                    草稿 {draftCourses.length}
                  </Badge>
                  <Badge size="sm" variant="subtle" colorPalette="green">
                    已发布 {publishedCourses.length}
                  </Badge>
                </HStack>
              </HStack>
            </VStack>

            <Button
              colorPalette="blue"
              leftIcon={<FiPlus />}
              size="md"
              onClick={onCreateCourse}
            >
              创建新课程
            </Button>
          </HStack>

          {/* Search and Filter */}
          <HStack gap="4" mb="6">
            <InputGroup flex="1" maxW="400px">
              <InputLeftElement>
                <FiSearch color="var(--chakra-colors-gray-400)" />
              </InputLeftElement>
              <Input
                placeholder="搜索课程标题或描述..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </InputGroup>

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'draft' | 'published')}
              maxW="150px"
            >
              <option value="all">全部状态</option>
              <option value="draft">草稿</option>
              <option value="published">已发布</option>
            </Select>
          </HStack>
        </Box>

        {/* Course Management Tabs */}
        <Box w="full">
          <Tabs variant="enclosed" size="md" w="full">
            <TabList>
              <Tab>
                <HStack gap="2">
                  <FiBookOpen size="16" />
                  <Text>课程列表</Text>
                  <Badge size="xs" variant="subtle">
                    {filteredCourses.length}
                  </Badge>
                </HStack>
              </Tab>
              
              <Tab>
                <HStack gap="2">
                  <FiHeart size="16" />
                  <Text>购买意向</Text>
                  <Badge size="xs" variant="subtle" colorPalette="red">
                    即将推出
                  </Badge>
                </HStack>
              </Tab>
            </TabList>

            <TabPanels>
              {/* Course List Tab */}
              <TabPanel p="0" pt="6">
                {filteredCourses.length === 0 ? (
                  // Empty state
                  <Box 
                    p="12" 
                    border="2px dashed" 
                    borderColor="gray.200" 
                    rounded="lg"
                    textAlign="center"
                    w="full"
                  >
                    <VStack gap="4">
                      <FiBookOpen size="48" color="var(--chakra-colors-gray-400)" />
                      <VStack gap="2">
                        <Text fontWeight="600" fontSize="lg" color="gray.600">
                          {courses.length === 0 ? "还没有创建任何课程" : "没有符合条件的课程"}
                        </Text>
                        <Text color="gray.500" fontSize="sm" maxW="md">
                          {courses.length === 0 
                            ? "开始创建您的第一门课程，与组织成员分享您的专业知识"
                            : "尝试调整搜索条件或筛选器来找到您想要的课程"
                          }
                        </Text>
                      </VStack>
                      {courses.length === 0 && (
                        <Button
                          colorPalette="blue"
                          leftIcon={<FiPlus />}
                          size="md"
                          onClick={onCreateCourse}
                        >
                          创建第一门课程
                        </Button>
                      )}
                    </VStack>
                  </Box>
                ) : (
                  // Course Grid
                  <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="6" w="full">
                    {filteredCourses.map((course) => (
                      <Box
                        key={course.id}
                        p="6"
                        border="1px solid"
                        borderColor="gray.200"
                        rounded="lg"
                        bg="white"
                        _hover={{
                          borderColor: "blue.300",
                          shadow: "md"
                        }}
                        transition="all 0.2s"
                      >
                        <VStack align="start" gap="4" h="full">
                          {/* Course Header */}
                          <Box w="full">
                            <HStack justify="space-between" align="start" mb="2">
                              <Text fontWeight="600" fontSize="lg" noOfLines={2}>
                                {course.title}
                              </Text>
                              <Badge
                                size="sm"
                                variant="subtle"
                                colorPalette={course.status === 'published' ? 'green' : 'orange'}
                              >
                                {course.status === 'published' ? '已发布' : '草稿'}
                              </Badge>
                            </HStack>
                            
                            <Text color="gray.600" fontSize="sm" noOfLines={3} mb="3">
                              {course.description}
                            </Text>
                            
                            <HStack justify="space-between" color="gray.500" fontSize="sm">
                              <Text>¥{course.price}</Text>
                              <Text>{course.duration}小时</Text>
                            </HStack>
                          </Box>

                          {/* Course Actions */}
                          <VStack gap="2" w="full" mt="auto">
                            <HStack gap="2" w="full">
                              <Button
                                size="sm"
                                variant="outline"
                                flex="1"
                                onClick={() => onEditCourse(course.id)}
                              >
                                编辑
                              </Button>
                              <Button
                                size="sm"
                                colorPalette={course.status === 'published' ? 'orange' : 'green'}
                                flex="1"
                                onClick={() => onTogglePublish(course.id, course.status !== 'published')}
                              >
                                {course.status === 'published' ? '下架' : '发布'}
                              </Button>
                            </HStack>
                            
                            {course.status === 'published' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                w="full"
                                onClick={() => onViewIntents(course.id)}
                                leftIcon={<FiHeart />}
                              >
                                查看购买意向
                              </Button>
                            )}
                          </VStack>
                        </VStack>
                      </Box>
                    ))}
                  </SimpleGrid>
                )}
              </TabPanel>

              {/* Purchase Intents Tab */}
              <TabPanel p="0" pt="6">
                <Box 
                  p="12" 
                  border="2px dashed" 
                  borderColor="gray.200" 
                  rounded="lg"
                  textAlign="center"
                  w="full"
                >
                  <VStack gap="4">
                    <FiHeart size="48" color="var(--chakra-colors-gray-400)" />
                    <VStack gap="2">
                      <Text fontWeight="600" fontSize="lg" color="gray.600">
                        购买意向管理即将推出
                      </Text>
                      <Text color="gray.500" fontSize="sm" maxW="md">
                        您将能够在这里查看和管理所有课程的购买意向，确认订单等
                      </Text>
                    </VStack>
                  </VStack>
                </Box>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Box>
      </VStack>
    </chakra.div>
  );
};

export { ProfessionalCourseView };