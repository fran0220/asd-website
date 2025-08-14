import { VStack, Text, Input, Textarea, Select, Portal, createListCollection } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import type { UseFormRegister, FieldErrors, UseFormSetValue } from "react-hook-form";
import type { ProfileFormData } from "../types";

interface ProfessionalFormFieldsProps extends HTMLChakraProps<"div"> {
  register: UseFormRegister<ProfileFormData>;
  errors: FieldErrors<ProfileFormData>;
  setValue: UseFormSetValue<ProfileFormData>;
  isLoading?: boolean;
}

const ProfessionalFormFields: FC<ProfessionalFormFieldsProps> = (props) => {
  const { register, errors, setValue, isLoading = false, ...rest } = props;

  // Create collection for service mode select
  const serviceModeCollection = createListCollection({
    items: [
      { label: "仅线上服务", value: "online" },
      { label: "仅线下服务", value: "offline" },
      { label: "线上+线下服务", value: "both" },
    ],
  });

  return (
    <VStack gap="4" align="stretch" {...rest}>
      {/* Profession Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">专业领域</Text>
        <Input
          {...register("profession")}
          placeholder="请输入您的专业领域"
          disabled={isLoading}
        />
      </VStack>

      {/* Experience Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">工作经验</Text>
        <Input
          {...register("experience", {
            valueAsNumber: true,
            min: { value: 0, message: "工作经验不能为负数" }
          })}
          type="number"
          placeholder="请输入工作年限"
          disabled={isLoading}
          borderColor={errors.experience ? "red.500" : "border"}
        />
        {errors.experience && (
          <Text fontSize="xs" color="red.500">
            {errors.experience.message}
          </Text>
        )}
      </VStack>

      {/* Hourly Rate Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">咨询费用 (元/小时)</Text>
        <Input
          {...register("hourlyRate", {
            valueAsNumber: true,
            min: { value: 0, message: "费用不能为负数" }
          })}
          type="number"
          placeholder="请输入时薪"
          disabled={isLoading}
          borderColor={errors.hourlyRate ? "red.500" : "border"}
        />
        {errors.hourlyRate && (
          <Text fontSize="xs" color="red.500">
            {errors.hourlyRate.message}
          </Text>
        )}
      </VStack>

      {/* Service Mode Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">服务方式</Text>
        <Select.Root
          collection={serviceModeCollection}
          defaultValue={["both"]}
          disabled={isLoading}
          onValueChange={(details) => {
            setValue("serviceMode", details.value[0] as "online" | "offline" | "both");
          }}
        >
          <Select.HiddenSelect />
          <Select.Control>
            <Select.Trigger>
              <Select.ValueText placeholder="选择服务方式" />
            </Select.Trigger>
            <Select.IndicatorGroup>
              <Select.Indicator />
            </Select.IndicatorGroup>
          </Select.Control>
          <Portal>
            <Select.Positioner>
              <Select.Content>
                {serviceModeCollection.items.map((item) => (
                  <Select.Item key={item.value} item={item}>
                    {item.label}
                    <Select.ItemIndicator />
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Positioner>
          </Portal>
        </Select.Root>
      </VStack>

      {/* Availability Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">可服务时间</Text>
        <Textarea
          {...register("availability")}
          placeholder="请描述您的可服务时间..."
          rows={3}
          disabled={isLoading}
          resize="vertical"
        />
      </VStack>
    </VStack>
  );
};

export default ProfessionalFormFields;