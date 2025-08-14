/**
 * Booking Confirmation Component
 * Displays booking details and confirmation status
 */

import React from 'react';
import {
  VStack,
  HStack,
  Text,
  Box,
  Badge,
  Alert,
  AlertIcon,
  AlertDescription,
  Button,
  Divider,
  Icon,
  Card,
  CardBody
} from '@chakra-ui/react';
import { CheckCircleIcon, ClockIcon, CalendarIcon, UserIcon } from '@chakra-ui/icons';
import type { ConsultationWithDetails } from '../../types';
import { useConfirmConsultation, useCancelConsultation } from '../../api/consultation-booking-hooks';

interface BookingConfirmationProps {
  consultation: ConsultationWithDetails;
  onConfirm?: () => void;
  onCancel?: () => void;
  showActions?: boolean;
  isProfessionalView?: boolean;
}

export const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
  consultation,
  onConfirm,
  onCancel,
  showActions = true,
  isProfessionalView = false
}) => {
  const confirmMutation = useConfirmConsultation();
  const cancelMutation = useCancelConsultation();

  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getEndTime = (startDate: Date, duration: number) => {
    const endDate = new Date(startDate.getTime() + duration * 60000);
    return formatTime(endDate);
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

  const handleConfirm = async () => {
    if (!isProfessionalView) return;
    
    try {
      await confirmMutation.mutateAsync({
        consultationId: consultation.id,
        data: {}
      });
      onConfirm?.();
    } catch (error) {
      console.error('Failed to confirm booking:', error);
    }
  };

  const handleCancel = async () => {
    const reason = prompt('Please provide a reason for cancellation:');
    if (!reason) return;

    try {
      await cancelMutation.mutateAsync({
        consultationId: consultation.id,
        data: { cancellationReason: reason }
      });
      onCancel?.();
    } catch (error) {
      console.error('Failed to cancel booking:', error);
    }
  };

  const canConfirm = isProfessionalView && 
    consultation.booking?.bookingStatus === 'PENDING_CONFIRMATION' &&
    consultation.status === 'SCHEDULED';

  const canCancel = consultation.status === 'SCHEDULED';

  return (
    <Card>
      <CardBody>
        <VStack spacing={6} align="stretch">
          {/* Header */}
          <HStack justify="space-between" align="start">
            <VStack align="start" spacing={2}>
              <HStack>
                <Icon as={CheckCircleIcon} color="green.500" />
                <Text fontSize="lg" fontWeight="bold">
                  Consultation Booking
                </Text>
              </HStack>
              <HStack spacing={2}>
                <Badge colorScheme={getStatusColor(consultation.status)}>
                  {consultation.status}
                </Badge>
                {consultation.booking && (
                  <Badge colorScheme={getBookingStatusColor(consultation.booking.bookingStatus)}>
                    {consultation.booking.bookingStatus.replace('_', ' ')}
                  </Badge>
                )}
              </HStack>
            </VStack>
          </HStack>

          <Divider />

          {/* Consultation Details */}
          <VStack spacing={4} align="stretch">
            {/* Date and Time */}
            <HStack>
              <Icon as={CalendarIcon} color="blue.500" />
              <VStack align="start" spacing={0}>
                <Text fontWeight="medium">Date & Time</Text>
                <Text color="gray.600">
                  {formatDateTime(consultation.scheduledAt)}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  Duration: {consultation.duration} minutes
                  ({formatTime(consultation.scheduledAt)} - {getEndTime(consultation.scheduledAt, consultation.duration)})
                </Text>
              </VStack>
            </HStack>

            {/* Professional */}
            <HStack>
              <Icon as={UserIcon} color="purple.500" />
              <VStack align="start" spacing={0}>
                <Text fontWeight="medium">Professional</Text>
                <Text color="gray.600">
                  {consultation.professionalUser.name}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  {consultation.professionalUser.email}
                </Text>
              </VStack>
            </HStack>

            {/* Client */}
            <HStack>
              <Icon as={UserIcon} color="green.500" />
              <VStack align="start" spacing={0}>
                <Text fontWeight="medium">Client</Text>
                <Text color="gray.600">
                  {consultation.clientUser.name}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  {consultation.clientUser.email}
                </Text>
              </VStack>
            </HStack>

            {/* Consultation Type */}
            <HStack>
              <Icon as={ClockIcon} color="orange.500" />
              <VStack align="start" spacing={0}>
                <Text fontWeight="medium">Type</Text>
                <Text color="gray.600">
                  {consultation.consultationType.replace('_', ' ')}
                </Text>
              </VStack>
            </HStack>

            {/* Notes */}
            {consultation.notes && (
              <VStack align="start" spacing={2}>
                <Text fontWeight="medium">Notes</Text>
                <Box p={3} bg="gray.50" borderRadius="md" w="full">
                  <Text color="gray.600">
                    {consultation.notes}
                  </Text>
                </Box>
              </VStack>
            )}
          </VStack>

          {/* Status Messages */}
          {consultation.booking?.bookingStatus === 'PENDING_CONFIRMATION' && (
            <Alert status="warning">
              <AlertIcon />
              <AlertDescription>
                {isProfessionalView 
                  ? 'This booking is pending your confirmation.'
                  : 'Your booking is pending professional confirmation.'
                }
              </AlertDescription>
            </Alert>
          )}

          {consultation.booking?.cancellationReason && (
            <Alert status="error">
              <AlertIcon />
              <VStack align="start" spacing={1}>
                <Text fontWeight="medium">Cancellation Reason:</Text>
                <Text>{consultation.booking.cancellationReason}</Text>
              </VStack>
            </Alert>
          )}

          {/* Action Buttons */}
          {showActions && (canConfirm || canCancel) && (
            <>
              <Divider />
              <HStack spacing={4}>
                {canConfirm && (
                  <Button
                    colorScheme="green"
                    onClick={handleConfirm}
                    isLoading={confirmMutation.isPending}
                    loadingText="Confirming..."
                  >
                    Confirm Booking
                  </Button>
                )}
                {canCancel && (
                  <Button
                    variant="outline"
                    colorScheme="red"
                    onClick={handleCancel}
                    isLoading={cancelMutation.isPending}
                    loadingText="Cancelling..."
                  >
                    Cancel Booking
                  </Button>
                )}
              </HStack>
            </>
          )}

          {/* Error Messages */}
          {confirmMutation.isError && (
            <Alert status="error">
              <AlertIcon />
              <AlertDescription>
                {confirmMutation.error?.message || 'Failed to confirm booking'}
              </AlertDescription>
            </Alert>
          )}

          {cancelMutation.isError && (
            <Alert status="error">
              <AlertIcon />
              <AlertDescription>
                {cancelMutation.error?.message || 'Failed to cancel booking'}
              </AlertDescription>
            </Alert>
          )}
        </VStack>
      </CardBody>
    </Card>
  );
};