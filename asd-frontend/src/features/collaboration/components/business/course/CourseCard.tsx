import {
  Card,
  Stack,
  Text,
  Button,
  Image,
  Avatar,
  Badge,
  Tag,
  Box,
  Wrap
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiClock, FiUsers, FiEye, FiHeart } from "react-icons/fi";
import { useColorModeValue } from "../../../components/ui/color-mode-hooks";
import type { Course } from "../types";

interface CourseCardProps extends HTMLChakraProps<"div"> {
  course: Course;
  userRole: 'parent' | 'professional';
  currentUserId: string;
  onViewDetails: (courseId: string) => void;
  onPurchaseIntent?: (courseId: string) => void;
  onEditCourse?: (courseId: string) => void;
  onTogglePublish?: (courseId: string, published: boolean) => void;
  isLoading?: boolean;
}

const CourseCard: FC<CourseCardProps> = (props) => {
  const {
    course,
    userRole,
    currentUserId,
    onViewDetails,
    onPurchaseIntent,
    onEditCourse,
    onTogglePublish,
    isLoading = false,
    ...rest
  } = props;

  const isOwner = course.instructorId === currentUserId;
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const hoverBorderColor = useColorModeValue('blue.300', 'blue.400');

  return (
    <Card.Root
      {...rest}
      bg={cardBg}
      borderWidth="1px"
      borderColor={borderColor}
      _hover={{
        borderColor: hoverBorderColor,
        shadow: 'lg',
        transform: 'translateY(-2px)'
      }}
      transition="all 0.2s ease-in-out"
      cursor="pointer"
      onClick={() => onViewDetails(course.id)}
    >
      <Card.Body p="0">
        <Stack direction="column" align="stretch" gap="0">
          {/* Course Image */}
          {course.imageUrl ? (
            <Image
              src={course.imageUrl}
              alt={course.title}
              w="full"
              h="200px"
              objectFit="cover"
              borderTopRadius="md"
            />
          ) : (
            <Box
              w="full"
              h="200px"
              bg="gray.100"
              borderTopRadius="md"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Text color="gray.400" fontSize="4xl">
                📚
              </Text>
            </Box>
          )}

          {/* Course Content */}
          <Stack direction="column" align="stretch" gap="4" p="6">
            {/* Header */}
            <Stack direction="column" align="stretch" gap="2">
              <Stack direction="row" justify="space-between" align="start">
                <Text
                  fontWeight="600"
                  fontSize="lg"
                  lineHeight="shorter"
                  noOfLines={2}
                  flex="1"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewDetails(course.id);
                  }}
                  _hover={{ color: "blue.500" }}
                  cursor="pointer"
                >
                  {course.title}
                </Text>
                
                <Badge
                  size="sm"
                  variant="subtle"
                  colorPalette={
                    course.status === 'published' ? 'green' :
                    course.status === 'draft' ? 'orange' : 'gray'
                  }
                  flexShrink={0}
                >
                  {course.status === 'published' ? '已发布' :
                   course.status === 'draft' ? '草稿' : '已下架'}
                </Badge>
              </Stack>

              <Text
                color="gray.600"
                fontSize="sm"
                noOfLines={3}
                lineHeight="base"
              >
                {course.description}
              </Text>
            </Stack>

            {/* Course Meta */}
            <Stack direction="column" align="stretch" gap="3">
              {/* Stats */}
              <Stack direction="row" justify="space-between" fontSize="sm" color="gray.500">
                <Stack direction="row" gap="4">
                  <Stack direction="row" gap="1">
                    <FiClock size="14" />
                    <Text>{course.duration}小时</Text>
                  </Stack>
                  <Stack direction="row" gap="1">
                    <FiUsers size="14" />
                    <Text>最多{course.maxParticipants}人</Text>
                  </Stack>
                </Stack>

                <Text fontWeight="600" fontSize="lg" color="blue.600">
                  ¥{course.price}
                </Text>
              </Stack>

              {/* Instructor */}
              <Stack direction="row" gap="2">
                <Avatar.Root size="sm">
                  <Avatar.Image src={course.instructor.avatar} />
                  <Avatar.Fallback name={course.instructor.name} />
                </Avatar.Root>
                <Stack direction="column" align="start" gap="0" flex="1">
                  <Text fontSize="sm" fontWeight="500">
                    {course.instructor.name}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    讲师
                  </Text>
                </Stack>
              </Stack>

              {/* Tags */}
              {course.tags.length > 0 && (
                <Wrap gap="1">
                  {course.tags.slice(0, 3).map((tag) => (
                    <div key={tag}>
                      <Tag.Root size="sm" variant="subtle" colorPalette="gray">
                        <Tag.Label>{tag}</Tag.Label>
                      </Tag.Root>
                    </div>
                  ))}
                  {course.tags.length > 3 && (
                    <div>
                      <Tag.Root size="sm" variant="subtle" colorPalette="gray">
                        <Tag.Label>+{course.tags.length - 3}</Tag.Label>
                      </Tag.Root>
                    </div>
                  )}
                </Wrap>
              )}
            </Stack>
          </Stack>
        </Stack>
      </Card.Body>

      {/* Actions */}
      <Card.Footer p="6" pt="0">
        <Stack direction="column" gap="2" w="full">
          <Stack direction="row" gap="2" w="full">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(course.id);
              }}
              flex="1"
            >
              <FiEye />
              查看详情
            </Button>

            {/* Parent Actions */}
            {userRole === 'parent' && course.status === 'published' && !isOwner && (
              <Button
                colorPalette="blue"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onPurchaseIntent?.(course.id);
                }}
                flex="1"
                loading={isLoading}
              >
                <FiHeart />
                购买意向
              </Button>
            )}
          </Stack>

          {/* Professional Actions */}
          {userRole === 'professional' && isOwner && (
            <Stack direction="row" gap="2" w="full">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditCourse?.(course.id);
                }}
                flex="1"
              >
                编辑
              </Button>
              <Button
                colorPalette={course.status === 'published' ? 'orange' : 'green'}
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePublish?.(course.id, course.status !== 'published');
                }}
                flex="1"
                loading={isLoading}
              >
                {course.status === 'published' ? '下架' : '发布'}
              </Button>
            </Stack>
          )}

          {/* Show owner message for parents */}
          {userRole === 'parent' && isOwner && (
            <Text fontSize="xs" color="gray.500" textAlign="center" w="full">
              这是您创建的课程
            </Text>
          )}
        </Stack>
      </Card.Footer>
    </Card.Root>
  );
};

export { CourseCard };