import { chakra, VStack, RadioGroup, Radio } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";

interface ServiceTypeFilterProps extends Omit<HTMLChakraProps<"div">, "onChange"> {
  label: string;
  value?: 'online' | 'offline' | 'both';
  onChange: (value: 'online' | 'offline' | 'both') => void;
}

const ServiceTypeFilter: FC<ServiceTypeFilterProps> = (props) => {
  const { 
    label, 
    value = 'both', 
    onChange,
    ...rest 
  } = props;

  const serviceTypes = [
    { value: "both", label: "两者皆可" },
    { value: "online", label: "仅在线服务" },
    { value: "offline", label: "仅线下服务" },
  ];

  const handleChange = (newValue: string) => {
    onChange(newValue as 'online' | 'offline' | 'both');
  };

  return (
    <chakra.div {...rest}>
      <VStack gap="3" align="stretch">
        <chakra.label fontSize="sm" fontWeight="medium" color="gray.700">
          {label}
        </chakra.label>
        
        <RadioGroup value={value} onValueChange={handleChange}>
          <VStack gap="2" align="stretch">
            {serviceTypes.map((serviceType) => (
              <Radio key={serviceType.value} value={serviceType.value} size="sm">
                {serviceType.label}
              </Radio>
            ))}
          </VStack>
        </RadioGroup>
      </VStack>
    </chakra.div>
  );
};

export { ServiceTypeFilter };