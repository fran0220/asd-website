/**
 * Consultation Booking Form Component
 * Handles the complete booking flow including availability selection and booking creation
 */

import React, { useState, useEffect } from 'react';
import {
  VStack,
  HStack,
  Text,
  Button,
  FormControl,
  FormLabel,
  Select,
  Textarea,
  Alert,
  AlertIcon,
  AlertDescription,
  Box,
  SimpleGrid,
  Badge,
  Divider
} from '@chakra-ui/react';
import {
  useGetProfessionalAvailability,
  useCreateConsultation
} from '../../api/consultation-booking-hooks';
import {
  useGetProfessional
} from '../../api/professional-hooks';
import type {
  TimeSlot,
  BookingFormData,
  CreateConsultationRequest
} from '../../types';
import { CONSULTATION_TYPES, DURATION_OPTIONS } from '../../types';
import { useAuth } from '../../../../hooks/useAuth';

interface BookingFormProps {
  professionalId: string;
  onSuccess?: (booking: any) => void;
  onCancel?: () => void;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  professionalId,
  onSuccess,
  onCancel
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState<Partial<BookingFormData>>({
    professionalId,
    consultationType: 'INITIAL_ASSESSMENT',
    duration: 60,
    notes: ''
  });
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);

  // Get professional data
  const { data: professional, isLoading: professionalLoading } = useGetProfessional(
    professionalId,
    { view: 'public', includeServices: false, includeAvailability: false }
  );

  // Get availability for selected date
  const { 
    data: availability, 
    isLoading: availabilityLoading, 
    error: availabilityError 
  } = useGetProfessionalAvailability(
    professionalId,
    {
      date: selectedDate,
      duration: formData.duration || 60,
      consultationType: formData.consultationType
    },
    !!selectedDate
  );

  // Create consultation mutation
  const createConsultation = useCreateConsultation();

  // Set default date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split('T')[0]);
  }, []);

  const handleInputChange = (field: keyof BookingFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Reset time slot selection when duration changes
    if (field === 'duration') {
      setSelectedTimeSlot(null);
    }
  };

  const handleTimeSlotSelect = (slot: TimeSlot) => {
    if (slot.available) {
      setSelectedTimeSlot(slot);
    }
  };

  const handleSubmit = async () => {
    if (!user?.id || !user?.activeOrganizationId || !selectedTimeSlot) {
      return;
    }

    const bookingData: CreateConsultationRequest = {
      organizationId: user.activeOrganizationId,
      clientUserId: user.id,
      professionalUserId: professionalId,
      consultationType: formData.consultationType || 'INITIAL_ASSESSMENT',
      scheduledAt: `${selectedDate}T${selectedTimeSlot.startTime}:00Z`,
      duration: formData.duration || 60,
      notes: formData.notes || undefined
    };

    try {
      const result = await createConsultation.mutateAsync(bookingData);
      onSuccess?.(result);
    } catch (error) {
      console.error('Booking failed:', error);
    }
  };

  const isFormValid = selectedDate && selectedTimeSlot && formData.consultationType && formData.duration;

  if (professionalLoading) {
    return (
      <Box p={4}>
        <Text>Loading professional information...</Text>
      </Box>
    );
  }

  return (
    <VStack spacing={6} align="stretch" p={4}>
      {/* Professional Info Header */}
      {professional && (
        <Box>
          <Text fontSize="lg" fontWeight="bold" mb={2}>
            Book with {professional.user?.name}
          </Text>
          <HStack flexWrap="wrap">
            {professional.specializations.map((spec) => (
              <Badge key={spec} colorScheme="blue" variant="subtle">
                {spec}
              </Badge>
            ))}
          </HStack>
        </Box>
      )}

      <Divider />

      {/* Consultation Type Selection */}
      <FormControl>
        <FormLabel>Consultation Type</FormLabel>
        <Select
          value={formData.consultationType}
          onChange={(e) => handleInputChange('consultationType', e.target.value)}
        >
          {CONSULTATION_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </Select>
      </FormControl>

      {/* Duration Selection */}
      <FormControl>
        <FormLabel>Duration</FormLabel>
        <Select
          value={formData.duration}
          onChange={(e) => handleInputChange('duration', Number(e.target.value))}
        >
          {DURATION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </FormControl>

      {/* Date Selection */}
      <FormControl>
        <FormLabel>Select Date</FormLabel>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value);
            setSelectedTimeSlot(null); // Reset time slot when date changes
          }}
          min={new Date().toISOString().split('T')[0]}
          style={{
            padding: '8px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            width: '100%'
          }}
        />
      </FormControl>

      {/* Time Slot Selection */}
      {selectedDate && (
        <FormControl>
          <FormLabel>Available Time Slots</FormLabel>
          {availabilityLoading && (
            <Text color="gray.600">Loading available times...</Text>
          )}
          
          {availabilityError && (
            <Alert status="error">
              <AlertIcon />
              <AlertDescription>
                Failed to load availability. Please try again.
              </AlertDescription>
            </Alert>
          )}

          {availability && (
            <SimpleGrid columns={{ base: 2, md: 3, lg: 4 }} spacing={2}>
              {availability.timeSlots.map((slot, index) => (
                <Button
                  key={index}
                  size="sm"
                  variant={selectedTimeSlot === slot ? "solid" : "outline"}
                  colorScheme={slot.available ? "blue" : "gray"}
                  isDisabled={!slot.available}
                  onClick={() => handleTimeSlotSelect(slot)}
                >
                  {slot.startTime}
                </Button>
              ))}
            </SimpleGrid>
          )}

          {availability && availability.timeSlots.length === 0 && (
            <Alert status="info">
              <AlertIcon />
              <AlertDescription>
                No available time slots for this date. Please select a different date.
              </AlertDescription>
            </Alert>
          )}
        </FormControl>
      )}

      {/* Notes */}
      <FormControl>
        <FormLabel>Notes (Optional)</FormLabel>
        <Textarea
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          placeholder="Any specific requirements or notes for the consultation..."
          maxLength={1000}
        />
      </FormControl>

      {/* Action Buttons */}
      <HStack spacing={4} pt={4}>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button
          colorScheme="blue"
          onClick={handleSubmit}
          isDisabled={!isFormValid}
          isLoading={createConsultation.isPending}
          loadingText="Booking..."
        >
          Book Consultation
        </Button>
      </HStack>

      {/* Error Display */}
      {createConsultation.isError && (
        <Alert status="error">
          <AlertIcon />
          <AlertDescription>
            {createConsultation.error?.message || 'Failed to book consultation'}
          </AlertDescription>
        </Alert>
      )}
    </VStack>
  );
};