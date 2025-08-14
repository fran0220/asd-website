import { chakra, VStack, NativeSelect } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";

interface UrgencyFilterProps extends Omit<HTMLChakraProps<"div">, "onChange"> {
  label: string;
  value?: 'low' | 'medium' | 'high';
  onChange: (value: 'low' | 'medium' | 'high') => void;
  placeholder?: string;
}

const UrgencyFilter: FC<UrgencyFilterProps> = (props) => {
  const { 
    label, 
    value = "", 
    onChange,
    placeholder = "选择紧急程度",
    ...rest 
  } = props;

  const urgencyLevels = [
    { value: "", label: placeholder },
    { value: "low", label: "低 - 可以等待" },
    { value: "medium", label: "中 - 近期需要" },
    { value: "high", label: "高 - 急需帮助" },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newValue = e.currentTarget.value;
    if (newValue) {
      onChange(newValue as 'low' | 'medium' | 'high');
    }
  };

  return (
    <chakra.div {...rest}>
      <VStack gap="2" align="stretch">
        <chakra.label fontSize="sm" fontWeight="medium" color="gray.700">
          {label}
        </chakra.label>
        
        <NativeSelect.Root>
          <NativeSelect.Field value={value} onChange={handleChange}>
            {urgencyLevels.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </NativeSelect.Field>
        </NativeSelect.Root>
      </VStack>
    </chakra.div>
  );
};

export { UrgencyFilter };