/**
 * Time Slot Selector Component
 * Interactive time slot selection for consultation booking
 */

import React from 'react';
import {
  SimpleGrid,
  Button,
  VStack,
  Text,
  Alert,
  AlertIcon,
  AlertDescription,
  Box
} from '@chakra-ui/react';
import type { TimeSlot } from '../../types';

interface TimeSlotSelectorProps {
  timeSlots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSlotSelect: (slot: TimeSlot) => void;
  isLoading?: boolean;
  error?: string | null;
  date: string;
}

export const TimeSlotSelector: React.FC<TimeSlotSelectorProps> = ({
  timeSlots,
  selectedSlot,
  onSlotSelect,
  isLoading = false,
  error = null,
  date
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getSlotButtonProps = (slot: TimeSlot) => {
    const isSelected = selectedSlot === slot;
    const isAvailable = slot.available;

    return {
      size: "sm" as const,
      variant: isSelected ? "solid" : "outline",
      colorScheme: isAvailable ? "blue" : "gray",
      isDisabled: !isAvailable,
      onClick: () => isAvailable && onSlotSelect(slot),
      _hover: isAvailable ? { transform: 'translateY(-1px)' } : {},
      transition: 'all 0.2s'
    };
  };

  const availableSlots = timeSlots.filter(slot => slot.available);
  const unavailableSlots = timeSlots.filter(slot => !slot.available);

  if (isLoading) {
    return (
      <VStack spacing={4} align="stretch">
        <Text color="gray.600">Loading available times for {formatDate(date)}...</Text>
        <Box height="100px" />
      </VStack>
    );
  }

  if (error) {
    return (
      <Alert status="error">
        <AlertIcon />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (timeSlots.length === 0) {
    return (
      <Alert status="info">
        <AlertIcon />
        <AlertDescription>
          No time slots available for {formatDate(date)}. Please select a different date.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <VStack spacing={4} align="stretch">
      <Text fontSize="sm" color="gray.600">
        Available times for {formatDate(date)}
      </Text>

      {/* Available Time Slots */}
      {availableSlots.length > 0 && (
        <VStack spacing={3} align="stretch">
          <Text fontSize="sm" fontWeight="medium" color="green.600">
            Available ({availableSlots.length} slots)
          </Text>
          <SimpleGrid columns={{ base: 2, md: 3, lg: 4 }} spacing={2}>
            {availableSlots.map((slot, index) => (
              <Button
                key={`available-${index}`}
                {...getSlotButtonProps(slot)}
              >
                {formatTime(slot.startTime)}
              </Button>
            ))}
          </SimpleGrid>
        </VStack>
      )}

      {/* Unavailable Time Slots (for reference) */}
      {unavailableSlots.length > 0 && (
        <VStack spacing={3} align="stretch">
          <Text fontSize="sm" fontWeight="medium" color="gray.500">
            Unavailable ({unavailableSlots.length} slots)
          </Text>
          <SimpleGrid columns={{ base: 2, md: 3, lg: 4 }} spacing={2}>
            {unavailableSlots.map((slot, index) => (
              <Button
                key={`unavailable-${index}`}
                {...getSlotButtonProps(slot)}
                opacity={0.6}
              >
                {formatTime(slot.startTime)}
              </Button>
            ))}
          </SimpleGrid>
        </VStack>
      )}

      {/* Selection Info */}
      {selectedSlot && (
        <Alert status="success" variant="subtle">
          <AlertIcon />
          <AlertDescription>
            Selected: {formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}
          </AlertDescription>
        </Alert>
      )}

      {/* Legend */}
      <Box fontSize="xs" color="gray.500">
        <Text>• Green outlined: Available</Text>
        <Text>• Blue filled: Selected</Text>
        <Text>• Gray: Unavailable</Text>
      </Box>
    </VStack>
  );
};