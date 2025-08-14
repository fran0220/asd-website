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
  useToast
} from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { FiSave, FiUser, FiSettings } from "react-icons/fi";
import { SpecializationSelector } from "./SpecializationSelector";
import type { 
  ProfessionalFormData, 
  CreateProfessionalRequest,
  UpdateProfessionalRequest,
  ProfessionalWithDetails 
} from "../../types";
import { 
  useCreateProfessional, 
  useUpdateProfessional 
} from "../../api/professional-hooks";

interface ProfessionalProfileFormProps {
  professionalProfile?: ProfessionalWithDetails | null;
  userId: string;
  organizationId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const ProfessionalProfileForm: FC<ProfessionalProfileFormProps> = ({
  professionalProfile,
  userId,
  organizationId,
  onSuccess,
  onCancel
}) => {
  const toast = useToast();
  const [certificationInput, setCertificationInput] = useState("");
  
  const createMutation = useCreateProfessional();
  const updateMutation = useUpdateProfessional();
  
  const isEditing = !!professionalProfile;
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm<ProfessionalFormData>({
    defaultValues: {
      specializations: professionalProfile?.specializations || [],
      certifications: professionalProfile?.certifications || [],
      bio: professionalProfile?.bio || ""
    }
  });

  const { handleSubmit, control, watch, setValue, formState: { errors, isDirty } } = form;

  const certifications = watch("certifications");

  const handleAddCertification = () => {
    if (certificationInput.trim() && !certifications.includes(certificationInput.trim())) {
      setValue("certifications", [...certifications, certificationInput.trim()], {
        shouldDirty: true
      });
      setCertificationInput("");
    }
  };

  const handleRemoveCertification = (certificationToRemove: string) => {
    setValue(
      "certifications", 
      certifications.filter(cert => cert !== certificationToRemove),
      { shouldDirty: true }
    );
  };

  const onSubmit = async (data: ProfessionalFormData) => {
    try {
      if (isEditing && professionalProfile) {
        const updateData: UpdateProfessionalRequest = {
          id: professionalProfile.id,
          ...data
        };
        await updateMutation.mutateAsync(updateData);
        toast({
          title: "Profile Updated",
          description: "Your professional profile has been updated successfully.",
          status: "success"
        });
      } else {
        const createData: CreateProfessionalRequest = {
          userId,
          organizationId,
          ...data
        };
        await createMutation.mutateAsync(createData);
        toast({
          title: "Profile Created",
          description: "Your professional profile has been created successfully.",
          status: "success"
        });
      }
      onSuccess?.();
    } catch (error: any) {
      toast({
        title: isEditing ? "Update Failed" : "Creation Failed",
        description: error.message || "An error occurred while saving your profile.",
        status: "error"
      });
    }
  };

  return (
    <Card maxW="4xl" mx="auto">
      <CardHeader>
        <HStack gap="3">
          <FiUser size="24" />
          <VStack align="start" gap="1">
            <Heading size="lg">
              {isEditing ? "Edit Professional Profile" : "Create Professional Profile"}
            </Heading>
            <Text color="gray.600" fontSize="sm">
              {isEditing 
                ? "Update your professional information and qualifications"
                : "Set up your professional profile to offer consultation services"
              }
            </Text>
          </VStack>
        </HStack>
      </CardHeader>

      <CardBody>
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack align="stretch" gap="6">
            {/* Specializations */}
            <Controller
              control={control}
              name="specializations"
              rules={{ 
                required: "Please select at least one specialization",
                validate: (value) => value.length > 0 || "Please select at least one specialization"
              }}
              render={({ field }) => (
                <SpecializationSelector
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.specializations?.message}
                  isDisabled={isLoading}
                />
              )}
            />

            {/* Certifications */}
            <Field
              label="Professional Certifications"
              helperText="Add your relevant certifications and credentials"
              errorText={errors.certifications?.message}
            >
              <VStack align="stretch" gap="3">
                <HStack>
                  <Input
                    placeholder="e.g., BCBA, Licensed Psychologist, PhD in Psychology"
                    value={certificationInput}
                    onChange={(e) => setCertificationInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCertification();
                      }
                    }}
                    disabled={isLoading}
                  />
                  <Button
                    onClick={handleAddCertification}
                    disabled={!certificationInput.trim() || isLoading}
                    variant="outline"
                    size="sm"
                  >
                    Add
                  </Button>
                </HStack>

                {certifications.length > 0 && (
                  <HStack wrap="wrap" gap="2">
                    {certifications.map((certification) => (
                      <Badge
                        key={certification}
                        variant="subtle"
                        colorPalette="blue"
                        size="sm"
                        cursor="pointer"
                        onClick={() => handleRemoveCertification(certification)}
                        title="Click to remove"
                      >
                        {certification} ×
                      </Badge>
                    ))}
                  </HStack>
                )}
              </VStack>
            </Field>

            {/* Bio */}
            <Field
              label="Professional Bio"
              helperText="Describe your background, experience, and approach to consultation"
              errorText={errors.bio?.message}
              required
            >
              <Controller
                control={control}
                name="bio"
                rules={{ 
                  required: "Professional bio is required",
                  minLength: {
                    value: 50,
                    message: "Bio must be at least 50 characters"
                  },
                  maxLength: {
                    value: 1000,
                    message: "Bio must be less than 1000 characters"
                  }
                }}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    placeholder="Tell potential clients about your experience, qualifications, and consultation approach..."
                    minH="120px"
                    disabled={isLoading}
                  />
                )}
              />
            </Field>

            {/* Form Actions */}
            <HStack justify="end" gap="3" pt="4" borderTop="1px solid" borderColor="gray.200">
              {onCancel && (
                <Button
                  variant="ghost"
                  onClick={onCancel}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              )}
              
              <Button
                type="submit"
                colorPalette="blue"
                loading={isLoading}
                loadingText={isEditing ? "Updating..." : "Creating..."}
                disabled={!isDirty && isEditing}
              >
                <FiSave /> {isEditing ? "Update Profile" : "Create Profile"}
              </Button>
            </HStack>
          </VStack>
        </form>
      </CardBody>
    </Card>
  );
};