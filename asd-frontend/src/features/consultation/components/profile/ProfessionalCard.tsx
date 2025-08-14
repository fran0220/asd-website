import {
  Card,
  CardBody,
  VStack,
  HStack,
  Text,
  Avatar,
  Badge,
  Button,
  IconButton,
  Box,
  Skeleton,
  Separator
} from "@chakra-ui/react";
import type { FC } from "react";
import { FiUser, FiDollarSign, FiClock, FiCalendar, FiEdit } from "react-icons/fi";
import type { ProfessionalWithDetails } from "../../types";
import { CONSULTATION_TYPES, DURATION_OPTIONS } from "../../types";

interface ProfessionalCardProps {
  professional: ProfessionalWithDetails;
  currentUserRole?: 'owner' | 'admin' | 'member';
  canManage?: boolean;
  onEdit?: (professionalId: string) => void;
  onBook?: (professionalId: string) => void;
  isLoading?: boolean;
  variant?: 'full' | 'compact';
}

export const ProfessionalCard: FC<ProfessionalCardProps> = ({
  professional,
  currentUserRole = 'member',
  canManage = false,
  onEdit,
  onBook,
  isLoading = false,
  variant = 'full'
}) => {
  if (isLoading) {
    return (
      <Card variant="outline">
        <CardBody>
          <HStack gap="4">
            <Skeleton w="16" h="16" rounded="full" />
            <VStack align="start" gap="2" flex="1">
              <Skeleton h="5" w="48" />
              <Skeleton h="4" w="64" />
              <HStack gap="2">
                <Skeleton h="6" w="20" />
                <Skeleton h="6" w="20" />
              </HStack>
            </VStack>
            <Skeleton w="8" h="8" rounded="md" />
          </HStack>
        </CardBody>
      </Card>
    );
  }

  const hasServices = professional.serviceOfferings?.length > 0;
  const hasAvailability = professional.availability?.length > 0;
  const isActive = professional.isActive;

  const formatCertifications = (certifications: string[]) => {
    if (certifications.length === 0) return "No certifications listed";
    if (certifications.length <= 2) return certifications.join(", ");
    return `${certifications.slice(0, 2).join(", ")} +${certifications.length - 2} more`;
  };

  const formatSpecializations = (specializations: string[]) => {
    if (specializations.length === 0) return [];
    return specializations.slice(0, 3);
  };

  const getServiceRateRange = () => {
    if (!hasServices) return null;
    const rates = professional.serviceOfferings.map(s => s.rate);
    const minRate = Math.min(...rates);
    const maxRate = Math.max(...rates);
    
    if (minRate === maxRate) {
      return `$${minRate}/hr`;
    }
    return `$${minRate}-${maxRate}/hr`;
  };

  const getServiceDurations = () => {
    if (!hasServices) return [];
    const durations = [...new Set(professional.serviceOfferings.map(s => s.duration))];
    return durations.map(duration => {
      const option = DURATION_OPTIONS.find(opt => opt.value === duration);
      return option?.label || `${duration}min`;
    });
  };

  return (
    <Card 
      variant="outline" 
      _hover={{ shadow: "md" }}
      opacity={isActive ? 1 : 0.7}
    >
      <CardBody>
        <VStack align="stretch" gap="4">
          {/* Header */}
          <HStack justify="space-between" align="start">
            <HStack gap="4" flex="1">
              <Avatar
                size={variant === 'compact' ? 'md' : 'lg'}
                src={professional.user?.image}
                name={professional.user?.name}
                bg="blue.500"
                color="white"
              />
              
              <VStack align="start" gap="1" flex="1" minW="0">
                <HStack gap="2" align="center">
                  <Text fontWeight="600" fontSize={variant === 'compact' ? 'md' : 'lg'} isTruncated>
                    {professional.user?.name || 'Professional'}
                  </Text>
                  <Badge
                    size="sm"
                    variant={isActive ? "subtle" : "outline"}
                    colorPalette={isActive ? "green" : "gray"}
                  >
                    {isActive ? "Active" : "Inactive"}
                  </Badge>
                </HStack>
                
                <Text fontSize="sm" color="gray.600" isTruncated>
                  {professional.user?.email}
                </Text>

                {/* Specializations */}
                <HStack gap="2" wrap="wrap">
                  {formatSpecializations(professional.specializations).map((spec) => (
                    <Badge
                      key={spec}
                      size="xs"
                      variant="outline"
                      colorPalette="blue"
                    >
                      {spec}
                    </Badge>
                  ))}
                  {professional.specializations.length > 3 && (
                    <Badge size="xs" variant="outline" colorPalette="gray">
                      +{professional.specializations.length - 3} more
                    </Badge>
                  )}
                </HStack>
              </VStack>
            </HStack>

            {/* Actions */}
            <VStack gap="2">
              {canManage && onEdit && (
                <IconButton
                  size="sm"
                  variant="ghost"
                  onClick={() => onEdit(professional.id)}
                  title="Edit Profile"
                >
                  <FiEdit />
                </IconButton>
              )}
              
              {onBook && isActive && hasServices && hasAvailability && (
                <Button
                  size="sm"
                  colorPalette="blue"
                  onClick={() => onBook(professional.id)}
                >
                  Book
                </Button>
              )}
            </VStack>
          </HStack>

          {variant === 'full' && (
            <>
              {/* Bio */}
              {professional.bio && (
                <Box>
                  <Text fontSize="sm" color="gray.700" noOfLines={3}>
                    {professional.bio}
                  </Text>
                </Box>
              )}

              <Separator />

              {/* Service Info */}
              <VStack align="stretch" gap="3">
                {/* Certifications */}
                <HStack gap="2" align="start">
                  <FiUser size="16" color="gray" />
                  <Text fontSize="sm" color="gray.600">
                    {formatCertifications(professional.certifications)}
                  </Text>
                </HStack>

                {/* Rates */}
                {hasServices && (
                  <HStack gap="2" align="center">
                    <FiDollarSign size="16" color="gray" />
                    <Text fontSize="sm" color="gray.600">
                      {getServiceRateRange()}
                    </Text>
                    {getServiceDurations().length > 0 && (
                      <>
                        <Text fontSize="sm" color="gray.400">•</Text>
                        <HStack gap="1">
                          <FiClock size="14" color="gray" />
                          <Text fontSize="sm" color="gray.600">
                            {getServiceDurations().join(", ")}
                          </Text>
                        </HStack>
                      </>
                    )}
                  </HStack>
                )}

                {/* Availability Status */}
                <HStack gap="2" align="center">
                  <FiCalendar size="16" color="gray" />
                  <Text fontSize="sm" color="gray.600">
                    {hasAvailability 
                      ? `${professional.availability.length} availability slots`
                      : "No availability set"
                    }
                  </Text>
                </HStack>

                {/* Service Types */}
                {hasServices && (
                  <Box>
                    <Text fontSize="xs" color="gray.500" mb="2">Services Offered:</Text>
                    <HStack gap="2" wrap="wrap">
                      {professional.serviceOfferings.map((service) => {
                        const typeLabel = CONSULTATION_TYPES.find(
                          type => type.value === service.consultationType
                        )?.label || service.consultationType;
                        
                        return (
                          <Badge
                            key={service.id}
                            size="xs"
                            variant="subtle"
                            colorPalette="green"
                          >
                            {typeLabel}
                          </Badge>
                        );
                      })}
                    </HStack>
                  </Box>
                )}
              </VStack>
            </>
          )}

          {/* Status Indicators */}
          {!isActive && (
            <Box p="2" bg="gray.50" rounded="md" borderLeft="3px solid" borderColor="gray.400">
              <Text fontSize="xs" color="gray.600">
                This professional profile is currently inactive
              </Text>
            </Box>
          )}

          {isActive && (!hasServices || !hasAvailability) && (
            <Box p="2" bg="orange.50" rounded="md" borderLeft="3px solid" borderColor="orange.400">
              <Text fontSize="xs" color="orange.700">
                {!hasServices && !hasAvailability 
                  ? "Setup required: Add services and availability"
                  : !hasServices 
                    ? "Setup required: Add service offerings"
                    : "Setup required: Add availability schedule"
                }
              </Text>
            </Box>
          )}

          {isActive && hasServices && hasAvailability && (
            <Box p="2" bg="green.50" rounded="md" borderLeft="3px solid" borderColor="green.400">
              <Text fontSize="xs" color="green.700">
                ✓ Ready to accept consultations
              </Text>
            </Box>
          )}
        </VStack>
      </CardBody>
    </Card>
  );
};