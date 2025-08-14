import {
  chakra,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Box,
  Spinner,
  Alert,
  Button,
  useDisclosure
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback } from "react";
import { FiBookOpen, FiPlus } from "react-icons/fi";
import { ProfessionalCourseView } from "./ProfessionalCourseView";
import { ParentCourseView } from "./ParentCourseView";
import { CreateCourseModal } from "./CreateCourseModal";
import { PurchaseIntentModal } from "./PurchaseIntentModal";
import type { Course, CourseCreateRequest, PurchaseIntentRequest } from "@/features/collaboration/types";

interface CourseMarketplaceTabProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  userRole?: 'parent' | 'professional' | 'admin' | 'owner';
  currentUserId: string;
  courses?: Course[];
  isLoading?: boolean;
  error?: Error | null;
  pendingActions?: Set<string>;
}

const CourseMarketplaceTab: FC<CourseMarketplaceTabProps> = (props) => {
  const { 
    organizationId, 
    userRole = 'professional',
    currentUserId,
    courses = [],
    isLoading = false, 
    error = null,
    pendingActions = new Set(),
    ...rest 
  } = props;

  // Modal state
  const { 
    isOpen: isCreateModalOpen, 
    onOpen: openCreateModal, 
    onClose: closeCreateModal 
  } = useDisclosure();
  
  const { 
    isOpen: isPurchaseModalOpen, 
    onOpen: openPurchaseModal, 
    onClose: closePurchaseModal 
  } = useDisclosure();

  // Selected course for purchase intent
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Determine if user is professional (can create courses)
  const isProfessional = userRole === 'professional' || userRole === 'admin' || userRole === 'owner';

  // Handle course actions
  const handleCreateCourse = useCallback(() => {
    setEditingCourse(null);
    openCreateModal();
  }, [openCreateModal]);

  const handleEditCourse = useCallback((courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (course) {
      setEditingCourse(course);
      openCreateModal();
    }
  }, [courses, openCreateModal]);

  const handleViewDetails = useCallback((courseId: string) => {
    // TODO: Implement course detail modal or navigation
    console.log('View course details:', courseId);
  }, []);

  const handlePurchaseIntent = useCallback((courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (course) {
      setSelectedCourse(course);
      openPurchaseModal();
    }
  }, [courses, openPurchaseModal]);

  const handleTogglePublish = useCallback((courseId: string, published: boolean) => {
    // TODO: Implement course publish/unpublish
    console.log('Toggle course publish:', courseId, published);
  }, []);

  const handleViewIntents = useCallback((courseId: string) => {
    // TODO: Implement view purchase intents for course
    console.log('View purchase intents for course:', courseId);
  }, []);

  // Handle course creation/editing
  const handleCourseSubmit = useCallback(async (courseData: CourseCreateRequest) => {
    // TODO: Implement actual API call
    console.log('Course submit:', courseData);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
  }, []);

  // Handle purchase intent submission
  const handlePurchaseIntentSubmit = useCallback(async (intentData: PurchaseIntentRequest) => {
    // TODO: Implement actual API call
    console.log('Purchase intent submit:', intentData);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="12">
          <VStack gap="4">
            <Spinner size="lg" color="blue.500" />
            <Text color="gray.500">加载课程市场...</Text>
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
              {error.message || '无法加载课程市场，请稍后重试'}
            </Text>
          </VStack>
        </Alert>
      </chakra.div>
    );
  }

  return (
    <chakra.div {...rest}>
      <Container maxW="full" p="0">
        {isProfessional ? (
          // Professional Course Management View
          <ProfessionalCourseView
            organizationId={organizationId}
            instructorId={currentUserId}
            courses={courses}
            isLoading={isLoading}
            error={error}
            onCreateCourse={handleCreateCourse}
            onEditCourse={handleEditCourse}
            onTogglePublish={handleTogglePublish}
            onViewIntents={handleViewIntents}
          />
        ) : (
          // Parent Course Browsing View
          <ParentCourseView
            organizationId={organizationId}
            parentId={currentUserId}
            courses={courses}
            isLoading={isLoading}
            error={error}
            onViewDetails={handleViewDetails}
            onPurchaseIntent={handlePurchaseIntent}
            pendingActions={pendingActions}
          />
        )}

        {/* Create/Edit Course Modal */}
        <CreateCourseModal
          isOpen={isCreateModalOpen}
          onClose={closeCreateModal}
          organizationId={organizationId}
          editCourse={editingCourse}
          onSubmit={handleCourseSubmit}
        />

        {/* Purchase Intent Modal */}
        <PurchaseIntentModal
          isOpen={isPurchaseModalOpen}
          onClose={closePurchaseModal}
          course={selectedCourse}
          onSubmit={handlePurchaseIntentSubmit}
        />
      </Container>
    </chakra.div>
  );
};

export { CourseMarketplaceTab };