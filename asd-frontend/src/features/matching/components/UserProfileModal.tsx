import {
  chakra,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalOverlay,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerCloseButton,
  DrawerOverlay,
  VStack,
  HStack,
  Text,
  Avatar,
  Badge,
  Divider,
  Box,
  Spinner,
  Alert,
  SimpleGrid,
  useBreakpointValue
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiMapPin, FiDollarSign, FiClock, FiStar, FiAward } from "react-icons/fi";
import { useGetUserProfile } from "../api";

interface UserProfileModalProps extends HTMLChakraProps<"div"> {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userRole: 'parent' | 'professional';
}

const UserProfileModal: FC<UserProfileModalProps> = (props) => {
  const { isOpen, onClose, userId, ...rest } = props;
  
  // Use drawer for mobile, modal for desktop
  const isMobile = useBreakpointValue({ base: true, md: false });
  
  // API hook to fetch user profile
  const { 
    data: profile, 
    isLoading, 
    error 
  } = useGetUserProfile(userId);

  const renderContent = () => {
    if (isLoading) {
      return (
        <VStack gap="4" py="8">
          <Spinner color="blue.500" size="lg" />
          <Text color="gray.500">加载用户资料...</Text>
        </VStack>
      );
    }

    if (error || !profile) {
      return (
        <Alert status="error" variant="subtle">
          <VStack align="start" gap="1">
            <Text fontWeight="600">加载失败</Text>
            <Text fontSize="sm">无法获取用户资料信息</Text>
          </VStack>
        </Alert>
      );
    }

    return (
      <VStack gap={{ base: "4", md: "6" }} align="stretch">
        {/* Header Section */}
        <VStack gap="3" align="center">
          <Avatar.Root size="xl">
            <Avatar.Image src={profile.avatar} alt={profile.name} />
            <Avatar.Fallback>{profile.name.charAt(0)}</Avatar.Fallback>
          </Avatar.Root>
          
          <VStack gap="1" align="center">
            <Text fontSize="xl" fontWeight="700">{profile.name}</Text>
            <HStack gap="2">
              <Badge 
                colorPalette={profile.role === 'professional' ? 'blue' : 'green'}
                variant="subtle"
              >
                {profile.role === 'professional' ? '专业咨询师' : '家长用户'}
              </Badge>
            </HStack>
          </VStack>
        </VStack>

        <Divider />

        {/* Basic Info */}
        <VStack gap="3" align="stretch">
          <Text fontSize="lg" fontWeight="600">基本信息</Text>
          
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
            <HStack gap="2" align="center">
              <Box color="gray.500">
                <FiMapPin size="16" />
              </Box>
              <Text fontSize="sm" color="gray.600">位置</Text>
              <Text fontSize="sm" fontWeight="500">{profile.location}</Text>
            </HStack>
            
            <HStack gap="2" align="center">
              <Box color="gray.500">
                <FiClock size="16" />
              </Box>
              <Text fontSize="sm" color="gray.600">加入时间</Text>
              <Text fontSize="sm" fontWeight="500">
                {new Date(profile.createdAt).toLocaleDateString('zh-CN')}
              </Text>
            </HStack>
          </SimpleGrid>
        </VStack>

        <Divider />

        {/* Role-specific content */}
        {profile.role === 'professional' && profile.professionalInfo ? (
          <VStack gap="4" align="stretch">
            <Text fontSize="lg" fontWeight="600">专业信息</Text>
            
            {/* Specialties */}
            <Box>
              <Text fontSize="sm" color="gray.600" mb="2">专业领域</Text>
              <HStack gap="2" wrap="wrap">
                {profile.professionalInfo.specialties.map((specialty, index) => (
                  <Badge key={index} colorPalette="blue" variant="outline">
                    {specialty}
                  </Badge>
                ))}
              </HStack>
            </Box>

            {/* Stats Grid */}
            <SimpleGrid columns={{ base: 2, md: 3 }} gap="4">
              <VStack gap="1" align="center" bg="blue.50" p="3" rounded="md">
                <HStack gap="1" color="blue.600">
                  <FiDollarSign size="16" />
                  <Text fontSize="sm" fontWeight="600">
                    ¥{profile.professionalInfo.hourlyRate}/小时
                  </Text>
                </HStack>
                <Text fontSize="xs" color="gray.500">咨询费用</Text>
              </VStack>

              <VStack gap="1" align="center" bg="green.50" p="3" rounded="md">
                <HStack gap="1" color="green.600">
                  <FiStar size="16" />
                  <Text fontSize="sm" fontWeight="600">
                    {profile.professionalInfo.rating.toFixed(1)}
                  </Text>
                </HStack>
                <Text fontSize="xs" color="gray.500">评分</Text>
              </VStack>

              <VStack gap="1" align="center" bg="orange.50" p="3" rounded="md">
                <HStack gap="1" color="orange.600">
                  <FiAward size="16" />
                  <Text fontSize="sm" fontWeight="600">
                    {profile.professionalInfo.completedSessions}
                  </Text>
                </HStack>
                <Text fontSize="xs" color="gray.500">完成咨询</Text>
              </VStack>
            </SimpleGrid>

            {/* Bio */}
            {profile.professionalInfo.bio && (
              <Box>
                <Text fontSize="sm" color="gray.600" mb="2">个人简介</Text>
                <Text fontSize="sm" lineHeight="tall">
                  {profile.professionalInfo.bio}
                </Text>
              </Box>
            )}

            {/* Certifications */}
            {profile.professionalInfo.certifications.length > 0 && (
              <Box>
                <Text fontSize="sm" color="gray.600" mb="2">认证资质</Text>
                <VStack gap="1" align="start">
                  {profile.professionalInfo.certifications.map((cert, index) => (
                    <Text key={index} fontSize="sm">• {cert}</Text>
                  ))}
                </VStack>
              </Box>
            )}
          </VStack>
        ) : profile.role === 'parent' && profile.parentInfo ? (
          <VStack gap="4" align="stretch">
            <Text fontSize="lg" fontWeight="600">需求信息</Text>
            
            {/* Children Info */}
            <Box>
              <Text fontSize="sm" color="gray.600" mb="2">孩子信息</Text>
              <VStack gap="2" align="stretch">
                {profile.parentInfo.children.map((child, index) => (
                  <Box key={index} bg="green.50" p="3" rounded="md">
                    <HStack justify="space-between" mb="1">
                      <Text fontSize="sm" fontWeight="600">{child.name}</Text>
                      <Text fontSize="sm" color="gray.600">{child.age}岁</Text>
                    </HStack>
                    <HStack gap="1" wrap="wrap">
                      {child.needs.map((need, needIndex) => (
                        <Badge key={needIndex} size="sm" colorPalette="green" variant="subtle">
                          {need}
                        </Badge>
                      ))}
                    </HStack>
                  </Box>
                ))}
              </VStack>
            </Box>

            {/* Service Preferences */}
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
              <Box>
                <Text fontSize="sm" color="gray.600" mb="1">预算范围</Text>
                <Text fontSize="sm" fontWeight="500">¥{profile.parentInfo.budget}/小时</Text>
              </Box>
              
              <Box>
                <Text fontSize="sm" color="gray.600" mb="1">服务类型偏好</Text>
                <Badge colorPalette="blue" variant="subtle">
                  {profile.parentInfo.preferredServiceType === 'online' ? '线上服务' : 
                   profile.parentInfo.preferredServiceType === 'offline' ? '线下服务' : '线上线下均可'}
                </Badge>
              </Box>
            </SimpleGrid>

            {/* Description */}
            {profile.parentInfo.description && (
              <Box>
                <Text fontSize="sm" color="gray.600" mb="2">需求描述</Text>
                <Text fontSize="sm" lineHeight="tall">
                  {profile.parentInfo.description}
                </Text>
              </Box>
            )}
          </VStack>
        ) : null}
      </VStack>
    );
  };

  // Mobile: Use Drawer
  if (isMobile) {
    return (
      <Drawer 
        isOpen={isOpen} 
        onClose={onClose} 
        placement="bottom"
        size="full"
      >
        <DrawerOverlay />
        <DrawerContent>
          <DrawerHeader>
            <Text>用户资料</Text>
            <DrawerCloseButton />
          </DrawerHeader>
          <DrawerBody pb="6">
            <chakra.div {...rest}>
              {renderContent()}
            </chakra.div>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
  }

  // Desktop: Use Modal
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      size="xl"
      scrollBehavior="inside"
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          <Text>用户资料</Text>
          <ModalCloseButton />
        </ModalHeader>
        <ModalBody pb="6">
          <chakra.div {...rest}>
            {renderContent()}
          </chakra.div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export { UserProfileModal };