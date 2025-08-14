import { chakra, Card, Avatar, Badge, HStack, VStack, Text, Icon, Button } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiMapPin, FiDollarSign, FiStar, FiClock, FiMessageCircle } from "react-icons/fi";
import type { ProfessionalCard as ProfessionalCardData } from "../types";

interface ProfessionalCardProps extends HTMLChakraProps<"div"> {
  professional: ProfessionalCardData;
  onCardClick?: (id: string) => void;
  onChatClick?: (targetUser: { id: string; name: string; avatar: string; role: 'professional' }) => void;
}

const ProfessionalCard: FC<ProfessionalCardProps> = (props) => {
  const { professional, onCardClick, onChatClick, ...rest } = props;

  const handleClick = () => {
    if (onCardClick) {
      onCardClick(professional.id);
    }
  };

  const handleChatClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onChatClick) {
      onChatClick({
        id: professional.id,
        name: professional.name,
        avatar: professional.avatar,
        role: 'professional'
      });
    }
  };

  return (
    <chakra.div {...rest}>
      <Card.Root 
        as="button"
        p="4" 
        cursor="pointer"
        transition="all 0.2s"
        _hover={{
          transform: "translateY(-2px)",
          shadow: "lg"
        }}
        onClick={handleClick}
        w="full"
        textAlign="left"
      >
        <VStack align="start" gap="3">
          {/* Header with Avatar and Basic Info */}
          <HStack gap="3" w="full">
            <Avatar.Root size="lg">
              <Avatar.Image src={professional.avatar} alt={professional.name} />
              <Avatar.Fallback>{professional.name.charAt(0)}</Avatar.Fallback>
            </Avatar.Root>
            <VStack align="start" gap="1" flex="1">
              <Text fontWeight="600" fontSize="lg" lineClamp={1}>
                {professional.name}
              </Text>
              <HStack gap="2" wrap="wrap">
                {professional.specialties.map((specialty) => (
                  <Badge 
                    key={specialty}
                    colorPalette="blue" 
                    variant="subtle"
                    size="sm"
                  >
                    {specialty}
                  </Badge>
                ))}
              </HStack>
            </VStack>
          </HStack>

          {/* Details */}
          <VStack align="start" gap="2" w="full">
            {/* Location */}
            <HStack gap="2">
              <Icon color="gray.500" boxSize="4">
                <FiMapPin />
              </Icon>
              <Text fontSize="sm" color="gray.600">
                {professional.location}
              </Text>
            </HStack>

            {/* Hourly Rate */}
            <HStack gap="2">
              <Icon color="gray.500" boxSize="4">
                <FiDollarSign />
              </Icon>
              <Text fontSize="sm" color="gray.600">
                ¥{professional.hourlyRate}/小时
              </Text>
            </HStack>

            {/* Experience */}
            <HStack gap="2">
              <Icon color="gray.500" boxSize="4">
                <FiClock />
              </Icon>
              <Text fontSize="sm" color="gray.600">
                {professional.experience}年经验
              </Text>
            </HStack>

            {/* Rating */}
            {professional.rating && (
              <HStack gap="2">
                <Icon color="yellow.400" boxSize="4">
                  <FiStar />
                </Icon>
                <Text fontSize="sm" color="gray.600">
                  {professional.rating.toFixed(1)}
                </Text>
              </HStack>
            )}
          </VStack>

          {/* Availability Badge and Chat Button */}
          <HStack justify="space-between" w="full" align="center">
            <HStack gap="2">
              <Badge 
                colorPalette={
                  professional.availability === 'online' ? 'green' :
                  professional.availability === 'offline' ? 'blue' : 'purple'
                }
                variant="outline"
                size="sm"
              >
                {professional.availability === 'online' ? '线上服务' :
                 professional.availability === 'offline' ? '线下服务' : '线上线下'}
              </Badge>

              {professional.certificationStatus === 'approved' && (
                <Badge colorPalette="green" variant="solid" size="sm">
                  已认证
                </Badge>
              )}
            </HStack>

            <Button
              size={{ base: "xs", md: "sm" }}
              variant="outline"
              colorPalette="blue"
              onClick={handleChatClick}
              aria-label="聊天咨询"
              _hover={{
                transform: "scale(1.05)",
                shadow: "sm"
              }}
            >
              <Icon boxSize={{ base: "3", md: "4" }}>
                <FiMessageCircle />
              </Icon>
              <Text display={{ base: "none", sm: "block" }}>聊天咨询</Text>
            </Button>
          </HStack>
        </VStack>
      </Card.Root>
    </chakra.div>
  );
};

export { ProfessionalCard };