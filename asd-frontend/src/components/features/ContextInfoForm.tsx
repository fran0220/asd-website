import { 
  chakra, 
  Button, 
  VStack, 
  HStack, 
  Card, 
  Text,
  Textarea,
  Field,
  NativeSelectRoot,
  NativeSelectField,
  Input
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { FaUser, FaCalendarAlt, FaClipboardList, FaPaperPlane } from "react-icons/fa";

interface ContextInfo {
  childAge?: string;
  childGender?: string;
  observationContext?: string;
  behaviorConcerns?: string;
  previousAssessments?: string;
  additionalNotes?: string;
}

interface ContextInfoFormProps extends HTMLChakraProps<"div"> {
  onSubmit: (contextInfo: ContextInfo) => void;
  isSubmitting?: boolean;
  disabled?: boolean;
}

const ContextInfoForm: FC<ContextInfoFormProps> = (props) => {
  const {
    onSubmit,
    isSubmitting = false,
    disabled = false,
    ...rest
  } = props;

  const [formData, setFormData] = useState<ContextInfo>({
    childAge: "",
    childGender: "",
    observationContext: "",
    behaviorConcerns: "",
    previousAssessments: "",
    additionalNotes: ""
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ContextInfo, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ContextInfo, string>> = {};

    // Required field validation
    if (!formData.observationContext?.trim()) {
      newErrors.observationContext = "请描述观察情境";
    }

    if (!formData.behaviorConcerns?.trim()) {
      newErrors.behaviorConcerns = "请描述主要关注的行为";
    }

    // Age validation if provided
    if (formData.childAge && formData.childAge.trim()) {
      const age = parseInt(formData.childAge);
      if (isNaN(age) || age < 0 || age > 18) {
        newErrors.childAge = "请输入有效的年龄（0-18岁）";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm() && !isSubmitting && !disabled) {
      // Clean up form data - remove empty strings
      const cleanedData: ContextInfo = Object.entries(formData).reduce((acc, [key, value]) => {
        if (value && value.trim() !== "") {
          acc[key as keyof ContextInfo] = value.trim();
        }
        return acc;
      }, {} as ContextInfo);

      onSubmit(cleanedData);
    }
  };

  const handleInputChange = (field: keyof ContextInfo, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const isFormValid = formData.observationContext?.trim() && formData.behaviorConcerns?.trim();

  return (
    <Card.Root w="full" {...rest}>
      <Card.Header>
        <HStack spacing="3">
          <chakra.div 
            w="10" 
            h="10" 
            bg="green.100" 
            borderRadius="full" 
            display="flex"
            alignItems="center"
            justifyContent="center"
            color="green.600"
          >
            <FaClipboardList size="20" />
          </chakra.div>
          <chakra.div>
            <Card.Title fontSize="lg">补充信息</Card.Title>
            <Card.Description>
              提供以下信息有助于获得更准确的分析结果
            </Card.Description>
          </chakra.div>
        </HStack>
      </Card.Header>

      <Card.Body>
        <chakra.form onSubmit={handleSubmit}>
          <VStack spacing="6" align="stretch">
            {/* Basic Information Section */}
            <chakra.div>
              <Text fontSize="md" fontWeight="semibold" mb="4" color="gray.700">
                <HStack spacing="2">
                  <FaUser size="16" />
                  <Text>基本信息</Text>
                </HStack>
              </Text>
              
              <VStack spacing="4" align="stretch">
                <HStack spacing="4">
                  <Field.Root flex="1">
                    <Field.Label>儿童年龄</Field.Label>
                    <Input
                      type="number"
                      placeholder="如：5"
                      value={formData.childAge || ""}
                      onChange={(e) => handleInputChange("childAge", e.target.value)}
                      disabled={disabled}
                      min="0"
                      max="18"
                    />
                    {errors.childAge && (
                      <Field.ErrorText>{errors.childAge}</Field.ErrorText>
                    )}
                  </Field.Root>

                  <Field.Root flex="1">
                    <Field.Label>儿童性别</Field.Label>
                    <NativeSelectRoot>
                      <NativeSelectField
                        value={formData.childGender || ""}
                        onChange={(e) => handleInputChange("childGender", e.target.value)}
                        disabled={disabled}
                        placeholder="请选择"
                      >
                        <option value="">请选择</option>
                        <option value="male">男</option>
                        <option value="female">女</option>
                        <option value="other">其他</option>
                      </NativeSelectField>
                    </NativeSelectRoot>
                  </Field.Root>
                </HStack>
              </VStack>
            </chakra.div>

            {/* Observation Context Section */}
            <chakra.div>
              <Text fontSize="md" fontWeight="semibold" mb="4" color="gray.700">
                <HStack spacing="2">
                  <FaCalendarAlt size="16" />
                  <Text>观察情境 *</Text>
                </HStack>
              </Text>

              <Field.Root>
                <Field.Label>请描述录制时的情境和环境</Field.Label>
                <Textarea
                  placeholder="例如：在家中客厅自由玩耍时录制，孩子正在进行积木游戏，持续约10分钟。环境相对安静，有父母在旁陪伴。"
                  value={formData.observationContext || ""}
                  onChange={(e) => handleInputChange("observationContext", e.target.value)}
                  disabled={disabled}
                  rows={4}
                />
                {errors.observationContext && (
                  <Field.ErrorText>{errors.observationContext}</Field.ErrorText>
                )}
                <Field.HelpText>
                  详细的情境描述有助于AI更准确地理解行为背景
                </Field.HelpText>
              </Field.Root>
            </chakra.div>

            {/* Behavior Concerns Section */}
            <chakra.div>
              <Field.Root>
                <Field.Label>主要关注的行为表现 *</Field.Label>
                <Textarea
                  placeholder="例如：注意到孩子在社交互动中较少主动发起对话，对他人的呼叫反应有延迟，偶尔会出现重复性动作。希望了解这些行为是否需要进一步关注。"
                  value={formData.behaviorConcerns || ""}
                  onChange={(e) => handleInputChange("behaviorConcerns", e.target.value)}
                  disabled={disabled}
                  rows={4}
                />
                {errors.behaviorConcerns && (
                  <Field.ErrorText>{errors.behaviorConcerns}</Field.ErrorText>
                )}
                <Field.HelpText>
                  请描述您最关心的行为特征，这将帮助AI重点分析相关方面
                </Field.HelpText>
              </Field.Root>
            </chakra.div>

            {/* Previous Assessments Section */}
            <chakra.div>
              <Field.Root>
                <Field.Label>既往评估历史</Field.Label>
                <Textarea
                  placeholder="例如：曾接受过CARS评估，分数为28分；在幼儿园老师建议下进行此次观察..."
                  value={formData.previousAssessments || ""}
                  onChange={(e) => handleInputChange("previousAssessments", e.target.value)}
                  disabled={disabled}
                  rows={3}
                />
                <Field.HelpText>
                  如有相关评估历史，请提供以便综合分析
                </Field.HelpText>
              </Field.Root>
            </chakra.div>

            {/* Additional Notes Section */}
            <chakra.div>
              <Field.Root>
                <Field.Label>其他补充信息</Field.Label>
                <Textarea
                  placeholder="例如：最近的环境变化、特殊情况说明等..."
                  value={formData.additionalNotes || ""}
                  onChange={(e) => handleInputChange("additionalNotes", e.target.value)}
                  disabled={disabled}
                  rows={3}
                />
                <Field.HelpText>
                  任何您认为可能影响分析结果的其他信息
                </Field.HelpText>
              </Field.Root>
            </chakra.div>

            {/* Required Fields Notice */}
            <chakra.div 
              bg="blue.50" 
              border="1px solid"
              borderColor="blue.200" 
              borderRadius="md" 
              p="4"
            >
              <Text fontSize="sm" color="blue.800">
                <strong>注意：</strong>标记有 * 的字段为必填项。提供详细信息将显著提高分析准确性，
                但如果某些信息不便透露，您可以选择不填写可选字段。
              </Text>
            </chakra.div>
          </VStack>
        </chakra.form>
      </Card.Body>

      <Card.Footer>
        <Button
          type="submit"
          onClick={handleSubmit}
          leftIcon={<FaPaperPlane />}
          colorScheme="green"
          size="lg"
          w="full"
          loading={isSubmitting}
          disabled={!isFormValid || disabled}
        >
          {isSubmitting ? "提交中..." : "提交分析请求"}
        </Button>
      </Card.Footer>
    </Card.Root>
  );
};

export { ContextInfoForm };
export type { ContextInfo };