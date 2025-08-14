import {
  VStack,
  HStack,
  Button,
  Field,
  Input,
  Card,
  CardBody,
  CardHeader,
  Heading,
  Text,
  Badge,
  IconButton,
  SimpleGrid,
  NativeSelect,
  useToast,
  Box,
  Checkbox
} from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { FiPlus, FiEdit2, FiTrash2, FiClock, FiCalendar } from "react-icons/fi";
import type { 
  Availability, 
  AvailabilityFormData,
  CreateAvailabilityRequest,
  UpdateAvailabilityRequest
} from "../../types";
import { DAYS_OF_WEEK } from "../../types";
import { 
  useListAvailability,
  useCreateAvailability, 
  useUpdateAvailability,
  useDeleteAvailability,
  useAvailabilityByDay
} from "../../api/availability-hooks";

interface AvailabilityCalendarProps {
  professionalId: string;
}

const AvailabilitySlotCard: FC<{
  slot: Availability;
  onEdit: (slot: Availability) => void;
  onDelete: (slotId: string) => void;
  isDeleting: boolean;
}> = ({ slot, onEdit, onDelete, isDeleting }) => {
  const dayLabel = DAYS_OF_WEEK.find(day => day.value === slot.dayOfWeek)?.label || 'Unknown';
  
  return (
    <Card variant="outline" size="sm">
      <CardBody>
        <VStack align="stretch" gap="2">
          <HStack justify="space-between" align="start">
            <VStack align="start" gap="1" flex="1">
              <Text fontWeight="600" fontSize="sm">
                {dayLabel}
              </Text>
              <HStack gap="1" fontSize="xs" color="gray.600">
                <FiClock size="12" />
                <Text>{slot.startTime} - {slot.endTime}</Text>
              </HStack>
              <Text fontSize="xs" color="gray.500">
                {slot.timeZone}
              </Text>
            </VStack>
            
            <HStack gap="1">
              <IconButton
                size="xs"
                variant="ghost"
                onClick={() => onEdit(slot)}
                disabled={isDeleting}
              >
                <FiEdit2 />
              </IconButton>
              <IconButton
                size="xs"
                variant="ghost"
                colorPalette="red"
                onClick={() => onDelete(slot.id)}
                loading={isDeleting}
                disabled={isDeleting}
              >
                <FiTrash2 />
              </IconButton>
            </HStack>
          </HStack>

          <HStack justify="space-between">
            <Badge
              size="xs"
              variant="subtle"
              colorPalette={slot.isRecurring ? "blue" : "orange"}
            >
              {slot.isRecurring ? "Recurring" : "One-time"}
            </Badge>
            
            {slot.specificDate && (
              <Text fontSize="xs" color="gray.600">
                {new Date(slot.specificDate).toLocaleDateString()}
              </Text>
            )}
          </HStack>
        </VStack>
      </CardBody>
    </Card>
  );
};

const AvailabilityForm: FC<{
  professionalId: string;
  editingSlot?: Availability | null;
  onSuccess: () => void;
  onCancel: () => void;
}> = ({ professionalId, editingSlot, onSuccess, onCancel }) => {
  const toast = useToast();
  const createMutation = useCreateAvailability();
  const updateMutation = useUpdateAvailability();
  
  const isEditing = !!editingSlot;
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm<AvailabilityFormData>({
    defaultValues: {
      dayOfWeek: editingSlot?.dayOfWeek || 0,
      startTime: editingSlot?.startTime || '09:00',
      endTime: editingSlot?.endTime || '17:00',
      timeZone: editingSlot?.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      isRecurring: editingSlot?.isRecurring ?? true,
      specificDate: editingSlot?.specificDate 
        ? new Date(editingSlot.specificDate).toISOString().split('T')[0] 
        : ''
    }
  });

  const { handleSubmit, control, watch, formState: { errors, isDirty } } = form;
  
  const isRecurring = watch('isRecurring');

  const onSubmit = async (data: AvailabilityFormData) => {
    try {
      // Validate time format
      const timePattern = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timePattern.test(data.startTime) || !timePattern.test(data.endTime)) {
        toast({
          title: "Invalid Time Format",
          description: "Please use HH:MM format (e.g., 09:00, 17:30).",
          status: "error"
        });
        return;
      }

      // Validate time range
      const startTime = new Date(`2000-01-01T${data.startTime}:00`);
      const endTime = new Date(`2000-01-01T${data.endTime}:00`);
      if (startTime >= endTime) {
        toast({
          title: "Invalid Time Range",
          description: "Start time must be before end time.",
          status: "error"
        });
        return;
      }

      const requestData = {
        professionalId,
        dayOfWeek: data.dayOfWeek,
        startTime: data.startTime,
        endTime: data.endTime,
        timeZone: data.timeZone,
        isRecurring: data.isRecurring,
        ...(data.specificDate && !data.isRecurring ? { 
          specificDate: new Date(data.specificDate) 
        } : {})
      };

      if (isEditing && editingSlot) {
        const updateData: UpdateAvailabilityRequest = {
          id: editingSlot.id,
          ...requestData
        };
        await updateMutation.mutateAsync(updateData);
        toast({
          title: "Availability Updated",
          description: "Availability slot has been updated successfully.",
          status: "success"
        });
      } else {
        const createData: CreateAvailabilityRequest = requestData;
        await createMutation.mutateAsync(createData);
        toast({
          title: "Availability Added",
          description: "Availability slot has been added successfully.",
          status: "success"
        });
      }
      onSuccess();
    } catch (error: any) {
      toast({
        title: isEditing ? "Update Failed" : "Creation Failed",
        description: error.message || "An error occurred while saving the availability.",
        status: "error"
      });
    }
  };

  return (
    <Card>
      <CardHeader pb="3">
        <Heading size="md">
          {isEditing ? "Edit Availability" : "Add Availability"}
        </Heading>
      </CardHeader>
      
      <CardBody>
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack align="stretch" gap="4">
            <HStack gap="4">
              <Field
                label="Day of Week"
                errorText={errors.dayOfWeek?.message}
                required
                flex="1"
              >
                <Controller
                  control={control}
                  name="dayOfWeek"
                  rules={{ required: "Day of week is required" }}
                  render={({ field }) => (
                    <NativeSelect.Root>
                      <NativeSelect.Field 
                        {...field} 
                        disabled={isLoading}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      >
                        {DAYS_OF_WEEK.map((day) => (
                          <option key={day.value} value={day.value}>
                            {day.label}
                          </option>
                        ))}
                      </NativeSelect.Field>
                      <NativeSelect.Indicator />
                    </NativeSelect.Root>
                  )}
                />
              </Field>

              <Field
                label="Time Zone"
                errorText={errors.timeZone?.message}
                required
                flex="1"
              >
                <Controller
                  control={control}
                  name="timeZone"
                  rules={{ required: "Time zone is required" }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      placeholder="e.g., America/New_York"
                      disabled={isLoading}
                    />
                  )}
                />
              </Field>
            </HStack>

            <HStack gap="4">
              <Field
                label="Start Time"
                errorText={errors.startTime?.message}
                required
                flex="1"
              >
                <Controller
                  control={control}
                  name="startTime"
                  rules={{ 
                    required: "Start time is required",
                    pattern: {
                      value: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
                      message: "Use HH:MM format (e.g., 09:00)"
                    }
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="time"
                      disabled={isLoading}
                    />
                  )}
                />
              </Field>

              <Field
                label="End Time"
                errorText={errors.endTime?.message}
                required
                flex="1"
              >
                <Controller
                  control={control}
                  name="endTime"
                  rules={{ 
                    required: "End time is required",
                    pattern: {
                      value: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
                      message: "Use HH:MM format (e.g., 17:00)"
                    }
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="time"
                      disabled={isLoading}
                    />
                  )}
                />
              </Field>
            </HStack>

            <Field>
              <Controller
                control={control}
                name="isRecurring"
                render={({ field }) => (
                  <Checkbox.Root
                    checked={field.value}
                    onCheckedChange={(e) => field.onChange(!!e.checked)}
                    disabled={isLoading}
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>
                      Recurring weekly availability
                    </Checkbox.Label>
                  </Checkbox.Root>
                )}
              />
            </Field>

            {!isRecurring && (
              <Field
                label="Specific Date"
                helperText="For one-time availability slots"
                errorText={errors.specificDate?.message}
              >
                <Controller
                  control={control}
                  name="specificDate"
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="date"
                      disabled={isLoading}
                    />
                  )}
                />
              </Field>
            )}

            <HStack justify="end" gap="3" pt="2">
              <Button
                variant="ghost"
                onClick={onCancel}
                disabled={isLoading}
              >
                Cancel
              </Button>
              
              <Button
                type="submit"
                colorPalette="blue"
                loading={isLoading}
                loadingText={isEditing ? "Updating..." : "Adding..."}
                disabled={!isDirty && isEditing}
              >
                {isEditing ? "Update Availability" : "Add Availability"}
              </Button>
            </HStack>
          </VStack>
        </form>
      </CardBody>
    </Card>
  );
};

const WeeklyCalendarView: FC<{
  availabilityByDay: Record<number, Availability[]>;
  onEdit: (slot: Availability) => void;
  onDelete: (slotId: string) => void;
  isDeleting: boolean;
}> = ({ availabilityByDay, onEdit, onDelete, isDeleting }) => {
  return (
    <SimpleGrid columns={7} gap="2" minH="200px">
      {DAYS_OF_WEEK.map((day) => (
        <Box key={day.value} p="3" border="1px solid" borderColor="gray.200" rounded="md">
          <Text fontWeight="600" fontSize="sm" mb="2" textAlign="center">
            {day.label}
          </Text>
          <VStack gap="1" align="stretch">
            {availabilityByDay[day.value]?.map((slot) => (
              <Box
                key={slot.id}
                p="2"
                bg="blue.50"
                rounded="sm"
                fontSize="xs"
                border="1px solid"
                borderColor="blue.200"
              >
                <HStack justify="space-between" align="start">
                  <VStack align="start" gap="0" flex="1">
                    <Text fontWeight="500">
                      {slot.startTime} - {slot.endTime}
                    </Text>
                    {slot.specificDate && (
                      <Text color="gray.600" fontSize="10px">
                        {new Date(slot.specificDate).toLocaleDateString()}
                      </Text>
                    )}
                  </VStack>
                  <HStack gap="1">
                    <IconButton
                      size="xs"
                      variant="ghost"
                      onClick={() => onEdit(slot)}
                      disabled={isDeleting}
                    >
                      <FiEdit2 size="10" />
                    </IconButton>
                    <IconButton
                      size="xs"
                      variant="ghost"
                      colorPalette="red"
                      onClick={() => onDelete(slot.id)}
                      loading={isDeleting}
                      disabled={isDeleting}
                    >
                      <FiTrash2 size="10" />
                    </IconButton>
                  </HStack>
                </HStack>
              </Box>
            )) || (
              <Text color="gray.400" fontSize="xs" textAlign="center">
                No availability
              </Text>
            )}
          </VStack>
        </Box>
      ))}
    </SimpleGrid>
  );
};

export const AvailabilityCalendar: FC<AvailabilityCalendarProps> = ({
  professionalId
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingSlot, setEditingSlot] = useState<Availability | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');
  
  const { data: availabilityByDay = {}, availability = [], isLoading, error } = useAvailabilityByDay(professionalId);
  const deleteMutation = useDeleteAvailability();

  const handleEdit = (slot: Availability) => {
    setEditingSlot(slot);
    setShowForm(true);
  };

  const handleDelete = async (slotId: string) => {
    try {
      await deleteMutation.mutateAsync({ id: slotId, professionalId });
    } catch (error: any) {
      // Error toast is handled by the hook
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingSlot(null);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingSlot(null);
  };

  if (showForm) {
    return (
      <AvailabilityForm
        professionalId={professionalId}
        editingSlot={editingSlot}
        onSuccess={handleFormSuccess}
        onCancel={handleFormCancel}
      />
    );
  }

  return (
    <VStack align="stretch" gap="4">
      <HStack justify="space-between" align="center">
        <VStack align="start" gap="1">
          <Heading size="md">Availability Calendar</Heading>
          <Text fontSize="sm" color="gray.600">
            Manage your consultation availability schedule
          </Text>
        </VStack>
        
        <HStack gap="2">
          <Button
            size="sm"
            variant={viewMode === 'calendar' ? 'solid' : 'outline'}
            onClick={() => setViewMode('calendar')}
          >
            <FiCalendar /> Calendar
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'list' ? 'solid' : 'outline'}
            onClick={() => setViewMode('list')}
          >
            List
          </Button>
          <Button
            colorPalette="blue"
            size="sm"
            onClick={() => setShowForm(true)}
          >
            <FiPlus /> Add Availability
          </Button>
        </HStack>
      </HStack>

      {error && (
        <Text color="red.500" fontSize="sm">
          Error loading availability: {error.message}
        </Text>
      )}

      {isLoading ? (
        <Text>Loading availability...</Text>
      ) : availability.length === 0 ? (
        <Card variant="outline">
          <CardBody textAlign="center" py="8">
            <VStack gap="3">
              <Text color="gray.500">No availability slots configured yet</Text>
              <Button
                colorPalette="blue"
                size="sm"
                onClick={() => setShowForm(true)}
              >
                <FiPlus /> Add Your First Availability
              </Button>
            </VStack>
          </CardBody>
        </Card>
      ) : (
        <>
          {viewMode === 'calendar' ? (
            <WeeklyCalendarView
              availabilityByDay={availabilityByDay}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending}
            />
          ) : (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
              {availability.map((slot) => (
                <AvailabilitySlotCard
                  key={slot.id}
                  slot={slot}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  isDeleting={deleteMutation.isPending}
                />
              ))}
            </SimpleGrid>
          )}
        </>
      )}
    </VStack>
  );
};