/**
 * Booking Management Component
 * Interface for managing existing bookings with filtering and actions
 */

import React, { useState } from 'react';
import {
  VStack,
  HStack,
  Text,
  Box,
  Badge,
  Button,
  Select,
  SimpleGrid,
  Card,
  CardBody,
  CardHeader,
  Alert,
  AlertIcon,
  AlertDescription,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  InputGroup,
  InputLeftElement,
  Input,
  Icon,
  Spinner,
  Center
} from '@chakra-ui/react';
import { SearchIcon, CalendarIcon, UserIcon, ClockIcon } from '@chakra-ui/icons';
import { useGetConsultations } from '../../api/consultation-booking-hooks';
import { BookingConfirmation } from './BookingConfirmation';
import type { ConsultationWithDetails, ConsultationQuery } from '../../types';
import { CONSULTATION_TYPES } from '../../types';

interface BookingManagementProps {
  isProfessionalView?: boolean;
  showCreateButton?: boolean;
  onCreateBooking?: () => void;
}

export const BookingManagement: React.FC<BookingManagementProps> = ({
  isProfessionalView = false,
  showCreateButton = true,
  onCreateBooking
}) => {
  const [filters, setFilters] = useState<ConsultationQuery>({
    page: 1,
    limit: 10
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<ConsultationWithDetails | null>(null);

  const { data: consultationsData, isLoading, error, refetch } = useGetConsultations(filters);

  const consultations = consultationsData?.consultations || [];
  const pagination = consultationsData?.pagination;

  const handleFilterChange = (field: keyof ConsultationQuery, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return 'blue';
      case 'IN_PROGRESS':
        return 'orange';
      case 'COMPLETED':
        return 'green';
      case 'CANCELLED':
        return 'red';
      default:
        return 'gray';
    }
  };

  const getBookingStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRMATION':
        return 'orange';
      case 'CONFIRMED':
        return 'green';
      case 'CANCELLED':
        return 'red';
      case 'RESCHEDULED':
        return 'blue';
      default:
        return 'gray';
    }
  };

  const filteredConsultations = consultations.filter(consultation => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      consultation.clientUser.name.toLowerCase().includes(searchLower) ||
      consultation.professionalUser.name.toLowerCase().includes(searchLower) ||
      consultation.consultationType.toLowerCase().includes(searchLower)
    );
  });

  const upcomingConsultations = filteredConsultations.filter(c => 
    c.status === 'SCHEDULED' && new Date(c.scheduledAt) > new Date()
  );

  const pastConsultations = filteredConsultations.filter(c => 
    c.status === 'COMPLETED' || c.status === 'CANCELLED' || 
    (c.status === 'SCHEDULED' && new Date(c.scheduledAt) <= new Date())
  );

  const pendingConfirmations = filteredConsultations.filter(c => 
    c.booking?.bookingStatus === 'PENDING_CONFIRMATION'
  );

  const ConsultationCard = ({ consultation }: { consultation: ConsultationWithDetails }) => (
    <Card size="sm" cursor="pointer" onClick={() => setSelectedBooking(consultation)} _hover={{ shadow: 'md' }}>
      <CardBody>
        <VStack align="start" spacing={2}>
          <HStack justify="space-between" w="full">
            <Text fontWeight="medium" fontSize="sm">
              {isProfessionalView ? consultation.clientUser.name : consultation.professionalUser.name}
            </Text>
            <HStack spacing={1}>
              <Badge size="sm" colorScheme={getStatusColor(consultation.status)}>
                {consultation.status}
              </Badge>
              {consultation.booking && (
                <Badge size="sm" colorScheme={getBookingStatusColor(consultation.booking.bookingStatus)}>
                  {consultation.booking.bookingStatus.split('_')[0]}
                </Badge>
              )}
            </HStack>
          </HStack>
          
          <HStack fontSize="xs" color="gray.600">
            <Icon as={CalendarIcon} />
            <Text>{formatDateTime(consultation.scheduledAt)}</Text>
          </HStack>
          
          <HStack fontSize="xs" color="gray.600">
            <Icon as={ClockIcon} />
            <Text>{consultation.duration} min</Text>
            <Text>•</Text>
            <Text>{consultation.consultationType.replace('_', ' ')}</Text>
          </HStack>
        </VStack>
      </CardBody>
    </Card>
  );

  if (selectedBooking) {
    return (
      <VStack spacing={4} align="stretch">
        <Button
          variant="ghost"
          alignSelf="start"
          onClick={() => setSelectedBooking(null)}
          size="sm"
        >
          ← Back to bookings
        </Button>
        <BookingConfirmation
          consultation={selectedBooking}
          isProfessionalView={isProfessionalView}
          onConfirm={() => {
            setSelectedBooking(null);
            refetch();
          }}
          onCancel={() => {
            setSelectedBooking(null);
            refetch();
          }}
        />
      </VStack>
    );
  }

  return (
    <VStack spacing={6} align="stretch">
      {/* Header */}
      <HStack justify="space-between">
        <Text fontSize="xl" fontWeight="bold">
          {isProfessionalView ? 'My Consultations' : 'My Bookings'}
        </Text>
        {showCreateButton && (
          <Button colorScheme="blue" onClick={onCreateBooking}>
            Book Consultation
          </Button>
        )}
      </HStack>

      {/* Filters */}
      <HStack spacing={4} flexWrap="wrap">
        <InputGroup maxW="300px">
          <InputLeftElement>
            <Icon as={SearchIcon} color="gray.400" />
          </InputLeftElement>
          <Input
            placeholder="Search bookings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </InputGroup>

        <Select
          placeholder="All Types"
          maxW="200px"
          value={filters.consultationType || ''}
          onChange={(e) => handleFilterChange('consultationType', e.target.value || undefined)}
        >
          {CONSULTATION_TYPES.map(type => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </Select>

        <Select
          placeholder="All Status"
          maxW="200px"
          value={filters.status || ''}
          onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
        >
          <option value="SCHEDULED">Scheduled</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
      </HStack>

      {/* Loading State */}
      {isLoading && (
        <Center py={8}>
          <Spinner size="lg" />
        </Center>
      )}

      {/* Error State */}
      {error && (
        <Alert status="error">
          <AlertIcon />
          <AlertDescription>
            {error.message || 'Failed to load consultations'}
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      {!isLoading && !error && (
        <Tabs>
          <TabList>
            <Tab>Upcoming ({upcomingConsultations.length})</Tab>
            {isProfessionalView && (
              <Tab>Pending Confirmation ({pendingConfirmations.length})</Tab>
            )}
            <Tab>Past ({pastConsultations.length})</Tab>
          </TabList>

          <TabPanels>
            {/* Upcoming Consultations */}
            <TabPanel px={0}>
              {upcomingConsultations.length === 0 ? (
                <Alert status="info">
                  <AlertIcon />
                  <AlertDescription>
                    No upcoming consultations found.
                  </AlertDescription>
                </Alert>
              ) : (
                <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                  {upcomingConsultations.map(consultation => (
                    <ConsultationCard key={consultation.id} consultation={consultation} />
                  ))}
                </SimpleGrid>
              )}
            </TabPanel>

            {/* Pending Confirmations (Professional View) */}
            {isProfessionalView && (
              <TabPanel px={0}>
                {pendingConfirmations.length === 0 ? (
                  <Alert status="info">
                    <AlertIcon />
                    <AlertDescription>
                      No bookings pending confirmation.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                    {pendingConfirmations.map(consultation => (
                      <ConsultationCard key={consultation.id} consultation={consultation} />
                    ))}
                  </SimpleGrid>
                )}
              </TabPanel>
            )}

            {/* Past Consultations */}
            <TabPanel px={0}>
              {pastConsultations.length === 0 ? (
                <Alert status="info">
                  <AlertIcon />
                  <AlertDescription>
                    No past consultations found.
                  </AlertDescription>
                </Alert>
              ) : (
                <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                  {pastConsultations.map(consultation => (
                    <ConsultationCard key={consultation.id} consultation={consultation} />
                  ))}
                </SimpleGrid>
              )}
            </TabPanel>
          </TabPanels>
        </Tabs>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <HStack justify="center" spacing={2}>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handlePageChange(pagination.page - 1)}
            isDisabled={pagination.page <= 1}
          >
            Previous
          </Button>
          
          <Text fontSize="sm" color="gray.600">
            Page {pagination.page} of {pagination.totalPages}
          </Text>
          
          <Button
            size="sm"
            variant="outline"
            onClick={() => handlePageChange(pagination.page + 1)}
            isDisabled={pagination.page >= pagination.totalPages}
          >
            Next
          </Button>
        </HStack>
      )}
    </VStack>
  );
};