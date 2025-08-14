import { VStack, Text, Input, Textarea, Select, Portal, createListCollection } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import type { UseFormRegister, FieldErrors, UseFormSetValue } from "react-hook-form";

interface ChildFormData {
  name: string;
  age: number;
  gender: "male" | "female" | "other";
  grade?: string;
  school?: string;
  interests: string;
  specialNeeds?: string;
  goals?: string;
}

interface ChildFormFieldsProps extends HTMLChakraProps<"div"> {
  register: UseFormRegister<ChildFormData>;
  errors: FieldErrors<ChildFormData>;
  setValue: UseFormSetValue<ChildFormData>;
  isLoading?: boolean;
  defaultGender?: "male" | "female" | "other";
}

const ChildFormFields: FC<ChildFormFieldsProps> = (props) => {
  const { register, errors, setValue, isLoading = false, defaultGender = "male", ...rest } = props;

  // Create collection for gender select
  const genderCollection = createListCollection({
    items: [
      { label: "男", value: "male" },
      { label: "女", value: "female" },
      { label: "其他", value: "other" },
    ],
  });

  return (
    <VStack gap="4" align="stretch" {...rest}>
      {/* Name Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">姓名 *</Text>
        <Input
          {...register("name", { 
            required: "请输入姓名",
            minLength: { value: 2, message: "姓名至少需要2个字符" }
          })}
          placeholder="请输入孩子的姓名"
          disabled={isLoading}
          borderColor={errors.name ? "red.500" : "border"}
        />
        {errors.name && (
          <Text fontSize="xs" color="red.500">
            {errors.name.message}
          </Text>
        )}
      </VStack>

      {/* Age Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">年龄 *</Text>
        <Input
          {...register("age", {
            required: "请输入年龄",
            valueAsNumber: true,
            min: { value: 1, message: "年龄必须大于0岁" },
            max: { value: 18, message: "年龄不能超过18岁" }
          })}
          type="number"
          placeholder="请输入年龄"
          disabled={isLoading}
          borderColor={errors.age ? "red.500" : "border"}
        />
        {errors.age && (
          <Text fontSize="xs" color="red.500">
            {errors.age.message}
          </Text>
        )}
      </VStack>

      {/* Gender Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">性别 *</Text>
        <Select.Root
          collection={genderCollection}
          defaultValue={[defaultGender]}
          disabled={isLoading}
          onValueChange={(details) => {
            setValue("gender", details.value[0] as "male" | "female" | "other");
          }}
        >
          <Select.HiddenSelect />
          <Select.Control>
            <Select.Trigger>
              <Select.ValueText placeholder="选择性别" />
            </Select.Trigger>
            <Select.IndicatorGroup>
              <Select.Indicator />
            </Select.IndicatorGroup>
          </Select.Control>
          <Portal>
            <Select.Positioner>
              <Select.Content>
                {genderCollection.items.map((item) => (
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

      {/* Grade Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">年级</Text>
        <Input
          {...register("grade")}
          placeholder="请输入年级"
          disabled={isLoading}
        />
      </VStack>

      {/* School Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">学校</Text>
        <Input
          {...register("school")}
          placeholder="请输入学校名称"
          disabled={isLoading}
        />
      </VStack>

      {/* Interests Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">兴趣爱好</Text>
        <Textarea
          {...register("interests")}
          placeholder="请输入兴趣爱好，用逗号分隔"
          rows={3}
          disabled={isLoading}
          resize="vertical"
        />
        <Text fontSize="xs" color="fg.muted">
          例如：画画, 音乐, 运动, 阅读
        </Text>
      </VStack>

      {/* Goals Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">培养目标</Text>
        <Textarea
          {...register("goals")}
          placeholder="请描述希望达到的培养目标..."
          rows={3}
          disabled={isLoading}
          resize="vertical"
        />
      </VStack>

      {/* Special Needs Field */}
      <VStack align="start" gap="1">
        <Text fontSize="sm" fontWeight="medium">特殊需求</Text>
        <Textarea
          {...register("specialNeeds")}
          placeholder="请描述任何特殊需求或注意事项..."
          rows={3}
          disabled={isLoading}
          resize="vertical"
        />
      </VStack>
    </VStack>
  );
};

export default ChildFormFields;
export type { ChildFormData };