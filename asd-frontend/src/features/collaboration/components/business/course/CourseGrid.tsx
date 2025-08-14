import {
  chakra,
  SimpleGrid,
  VStack,
  Text,
  Box,
  Spinner,
  Alert,
  Button
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiBookOpen, FiPlus } from "react-icons/fi";
import { CourseCard } from "./CourseCard";
import type { Course } from "@/features/collaboration/types";

interface CourseGridProps extends HTMLChakraProps<"div"> {
  courses: Course[];
  userRole: 'parent' | 'professional';
  currentUserId: string;
  isLoading?: boolean;
  error?: Error | null;
  emptyTitle?: string;
  emptyDescription?: string;
  showCreateButton?: boolean;
  onViewDetails: (courseId: string) => void;
  onPurchaseIntent?: (courseId: string) => void;
  onEditCourse?: (courseId: string) => void;
  onTogglePublish?: (courseId: string, published: boolean) => void;
  onCreateCourse?: () => void;
  pendingActions?: Set<string>;
}

const CourseGrid: FC<CourseGridProps> = (props) => {
  const {
    courses,
    userRole,
    currentUserId,
    isLoading = false,
    error = null,
    emptyTitle,
    emptyDescription,
    showCreateButton = false,
    onViewDetails,
    onPurchaseIntent,
    onEditCourse,
    onTogglePublish,
    onCreateCourse,
    pendingActions = new Set(),
    ...rest
  } = props;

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

  // Empty state
  if (courses.length === 0) {
    const defaultEmptyTitle = userRole === 'professional' 
      ? "还没有创建任何课程"
      : "暂无可用课程";
    
    const defaultEmptyDescription = userRole === 'professional'
      ? "开始创建您的第一门课程，与组织成员分享您的专业知识"
      : "组织内暂时没有发布的课程，请等待专业人员发布课程后再来浏览";

    return (
      <chakra.div {...rest}>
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
                {emptyTitle || defaultEmptyTitle}
              </Text>
              <Text color="gray.500" fontSize="sm" maxW="md">
                {emptyDescription || defaultEmptyDescription}
              </Text>
            </VStack>
            {showCreateButton && onCreateCourse && (
              <Button
                colorPalette="blue"
                size="md"
                onClick={onCreateCourse}
              >
                <FiPlus />
                创建第一门课程
              </Button>
            )}
          </VStack>
        </Box>
      </chakra.div>
    );
  }

  // Course grid
  return (
    <chakra.div {...rest}>
      <SimpleGrid
        columns={{
          base: 1,        // 1 column on mobile
          sm: 1,          // 1 column on small screens
          md: 2,          // 2 columns on medium screens
          lg: 3,          // 3 columns on large screens
          xl: 4           // 4 columns on extra large screens
        }}
        gap="6"
        w="full"
      >
        {courses.map((course) => {
          const isActionLoading = pendingActions.has(course.id);
          
          return (
            <CourseCard
              key={course.id}
              course={course}
              userRole={userRole}
              currentUserId={currentUserId}
              onViewDetails={onViewDetails}
              onPurchaseIntent={onPurchaseIntent}
              onEditCourse={onEditCourse}
              onTogglePublish={onTogglePublish}
              isLoading={isActionLoading}
            />
          );
        })}
      </SimpleGrid>
    </chakra.div>
  );
};

export { CourseGrid };