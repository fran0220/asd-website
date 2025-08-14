import { chakra, VStack, CheckboxGroup, Checkbox } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";

interface SpecialtyFilterProps extends Omit<HTMLChakraProps<"div">, "onChange"> {
  label: string;
  value?: string[];
  onChange: (value: string[]) => void;
}

const SpecialtyFilter: FC<SpecialtyFilterProps> = (props) => {
  const { 
    label, 
    value = [], 
    onChange,
    ...rest 
  } = props;

  // Mock specialty data - in real implementation, this would come from API
  const specialties = [
    { value: "psychologist", label: "心理咨询" },
    { value: "special_education", label: "特殊教育" },
    { value: "speech_therapy", label: "语言治疗" },
    { value: "occupational_therapy", label: "职业治疗" },
    { value: "behavioral_therapy", label: "行为干预" },
    { value: "cognitive_training", label: "认知训练" },
    { value: "physical_therapy", label: "物理治疗" },
    { value: "music_therapy", label: "音乐治疗" },
  ];

  const handleChange = (newValue: string[]) => {
    onChange(newValue);
  };

  return (
    <chakra.div {...rest}>
      <VStack gap="3" align="stretch">
        <chakra.label fontSize="sm" fontWeight="medium" color="gray.700">
          {label}
        </chakra.label>
        
        <CheckboxGroup value={value} onValueChange={handleChange}>
          <VStack gap="2" align="stretch">
            {specialties.map((specialty) => (
              <Checkbox key={specialty.value} value={specialty.value} size="sm">
                {specialty.label}
              </Checkbox>
            ))}
          </VStack>
        </CheckboxGroup>
      </VStack>
    </chakra.div>
  );
};

export { SpecialtyFilter };