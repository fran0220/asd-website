import {
  VStack,
  HStack,
  Button,
  Field,
  Input,
  Textarea,
  Card,
  CardBody,
  CardHeader,
  Heading,
  Text,
  Badge,
  IconButton,
  SimpleGrid,
  NativeSelect,
  useToast
} from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { FiPlus, FiEdit2, FiTrash2, FiDollarSign, FiClock } from "react-icons/fi";
import type { 
  ServiceOffering, 
  ServiceOfferingFormData,
  CreateServiceOfferingRequest,
  UpdateServiceOfferingRequest
} from "../../types";
import { CONSULTATION_TYPES, DURATION_OPTIONS } from "../../types";
import { 
  useListServiceOfferings,
  useCreateServiceOffering, 
  useUpdateServiceOffering,
  useDeleteServiceOffering
} from "../../api/service-offering-hooks";

interface ServiceOfferingManagerProps {
  professionalId: string;
}

const ServiceOfferingCard: FC<{
  offering: ServiceOffering;
  onEdit: (offering: ServiceOffering) => void;
  onDelete: (offeringId: string) => void;
  isDeleting: boolean;
}> = ({ offering, onEdit, onDelete, isDeleting }) => {
  const consultationTypeLabel = CONSULTATION_TYPES.find(
    type => type.value === offering.consultationType
  )?.label || offering.consultationType;

  const durationLabel = DURATION_OPTIONS.find(
    option => option.value === offering.duration
  )?.label || `${offering.duration} minutes`;

  return (
    <Card variant="outline" size="sm">
      <CardBody>
        <VStack align="stretch" gap="3">
          <HStack justify="space-between" align="start">
            <VStack align="start" gap="1" flex="1">
              <Text fontWeight="600" fontSize="sm">
                {consultationTypeLabel}
              </Text>
              <HStack gap="3" fontSize="xs" color="gray.600">
                <HStack gap="1">
                  <FiClock size="12" />
                  <Text>{durationLabel}</Text>
                </HStack>
                <HStack gap="1">
                  <FiDollarSign size="12" />
                  <Text>${offering.rate}/hour</Text>
                </HStack>
              </HStack>
            </VStack>
            
            <HStack gap="1">
              <IconButton
                size="xs"
                variant="ghost"
                onClick={() => onEdit(offering)}
                disabled={isDeleting}
              >
                <FiEdit2 />
              </IconButton>
              <IconButton
                size="xs"
                variant="ghost"
                colorPalette="red"
                onClick={() => onDelete(offering.id)}
                loading={isDeleting}
                disabled={isDeleting}
              >
                <FiTrash2 />
              </IconButton>
            </HStack>
          </HStack>

          {offering.description && (
            <Text fontSize="xs" color="gray.700" noOfLines={2}>
              {offering.description}
            </Text>
          )}

          <HStack justify="space-between">
            <Badge
              size="xs"
              variant={offering.isActive ? "subtle" : "outline"}
              colorPalette={offering.isActive ? "green" : "gray"}
            >
              {offering.isActive ? "Active" : "Inactive"}
            </Badge>
          </HStack>
        </VStack>
      </CardBody>
    </Card>
  );
};

const ServiceOfferingForm: FC<{
  professionalId: string;
  editingOffering?: ServiceOffering | null;
  onSuccess: () => void;
  onCancel: () => void;
}> = ({ professionalId, editingOffering, onSuccess, onCancel }) => {
  const toast = useToast();
  const createMutation = useCreateServiceOffering();
  const updateMutation = useUpdateServiceOffering();
  
  const isEditing = !!editingOffering;
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm<ServiceOfferingFormData>({
    defaultValues: {
      consultationType: editingOffering?.consultationType || 'INITIAL_ASSESSMENT',
      duration: editingOffering?.duration || 60,
      rate: editingOffering?.rate?.toString() || '',
      description: editingOffering?.description || ''
    }
  });

  const { handleSubmit, control, formState: { errors, isDirty } } = form;

  const onSubmit = async (data: ServiceOfferingFormData) => {
    try {
      const rate = parseFloat(data.rate);
      if (isNaN(rate) || rate <= 0) {
        toast({
          title: "Invalid Rate",
          description: "Please enter a valid hourly rate.",
          status: "error"
        });
        return;
      }

      if (isEditing && editingOffering) {
        const updateData: UpdateServiceOfferingRequest = {
          id: editingOffering.id,
          ...data,
          rate
        };
        await updateMutation.mutateAsync(updateData);
        toast({
          title: "Service Updated",
          description: "Service offering has been updated successfully.",
          status: "success"
        });
      } else {
        const createData: CreateServiceOfferingRequest = {
          professionalId,
          ...data,
          rate
        };
        await createMutation.mutateAsync(createData);
        toast({
          title: "Service Created",
          description: "Service offering has been created successfully.",
          status: "success"
        });
      }
      onSuccess();
    } catch (error: any) {
      toast({
        title: isEditing ? "Update Failed" : "Creation Failed",
        description: error.message || "An error occurred while saving the service offering.",
        status: "error"
      });
    }
  };

  return (
    <Card>
      <CardHeader pb="3">
        <Heading size="md">
          {isEditing ? "Edit Service Offering" : "Add Service Offering"}
        </Heading>
      </CardHeader>
      
      <CardBody>
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack align="stretch" gap="4">
            <Field
              label="Consultation Type"
              errorText={errors.consultationType?.message}
              required
            >
              <Controller
                control={control}
                name="consultationType"
                rules={{ required: "Consultation type is required" }}
                render={({ field }) => (
                  <NativeSelect.Root>
                    <NativeSelect.Field {...field} disabled={isLoading}>
                      {CONSULTATION_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                )}
              />
            </Field>

            <HStack gap="4">
              <Field
                label="Duration"
                errorText={errors.duration?.message}
                required
                flex="1"
              >
                <Controller
                  control={control}
                  name="duration"
                  rules={{ required: "Duration is required" }}
                  render={({ field }) => (
                    <NativeSelect.Root>
                      <NativeSelect.Field 
                        {...field} 
                        disabled={isLoading}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      >
                        {DURATION_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </NativeSelect.Field>
                      <NativeSelect.Indicator />
                    </NativeSelect.Root>
                  )}
                />
              </Field>

              <Field
                label="Hourly Rate ($)"
                errorText={errors.rate?.message}
                required
                flex="1"
              >
                <Controller
                  control={control}
                  name="rate"
                  rules={{ 
                    required: "Rate is required",
                    pattern: {
                      value: /^\d+(\.\d{1,2})?$/,
                      message: "Enter a valid rate (e.g., 150.00)"
                    }
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      placeholder="150.00"
                      disabled={isLoading}
                    />
                  )}
                />
              </Field>
            </HStack>

            <Field
              label="Service Description"
              helperText="Describe what's included in this consultation service"
              errorText={errors.description?.message}
            >
              <Controller
                control={control}
                name="description"
                render={({ field }) => (
                  <Textarea
                    {...field}
                    placeholder="Describe the service, what clients can expect, and any special focus areas..."
                    minH="80px"
                    disabled={isLoading}
                  />
                )}
              />
            </Field>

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
                loadingText={isEditing ? "Updating..." : "Creating..."}
                disabled={!isDirty && isEditing}
              >
                {isEditing ? "Update Service" : "Add Service"}
              </Button>
            </HStack>
          </VStack>
        </form>
      </CardBody>
    </Card>
  );
};

export const ServiceOfferingManager: FC<ServiceOfferingManagerProps> = ({
  professionalId
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingOffering, setEditingOffering] = useState<ServiceOffering | null>(null);
  
  const { data: offerings = [], isLoading, error } = useListServiceOfferings(professionalId);
  const deleteMutation = useDeleteServiceOffering();

  const handleEdit = (offering: ServiceOffering) => {
    setEditingOffering(offering);
    setShowForm(true);
  };

  const handleDelete = async (offeringId: string) => {
    try {
      await deleteMutation.mutateAsync({ id: offeringId, professionalId });
    } catch (error: any) {
      // Error toast is handled by the hook
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingOffering(null);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingOffering(null);
  };

  if (showForm) {
    return (
      <ServiceOfferingForm
        professionalId={professionalId}
        editingOffering={editingOffering}
        onSuccess={handleFormSuccess}
        onCancel={handleFormCancel}
      />
    );
  }

  return (
    <VStack align="stretch" gap="4">
      <HStack justify="space-between" align="center">
        <VStack align="start" gap="1">
          <Heading size="md">Service Offerings</Heading>
          <Text fontSize="sm" color="gray.600">
            Configure your consultation services and pricing
          </Text>
        </VStack>
        
        <Button
          colorPalette="blue"
          size="sm"
          onClick={() => setShowForm(true)}
        >
          <FiPlus /> Add Service
        </Button>
      </HStack>

      {error && (
        <Text color="red.500" fontSize="sm">
          Error loading services: {error.message}
        </Text>
      )}

      {isLoading ? (
        <Text>Loading services...</Text>
      ) : offerings.length === 0 ? (
        <Card variant="outline">
          <CardBody textAlign="center" py="8">
            <VStack gap="3">
              <Text color="gray.500">No service offerings configured yet</Text>
              <Button
                colorPalette="blue"
                size="sm"
                onClick={() => setShowForm(true)}
              >
                <FiPlus /> Add Your First Service
              </Button>
            </VStack>
          </CardBody>
        </Card>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
          {offerings.map((offering) => (
            <ServiceOfferingCard
              key={offering.id}
              offering={offering}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending}
            />
          ))}
        </SimpleGrid>
      )}
    </VStack>
  );
};