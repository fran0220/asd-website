import { chakra, VStack, NativeSelect } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";

interface LocationFilterProps extends Omit<HTMLChakraProps<"div">, "onChange"> {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const LocationFilter: FC<LocationFilterProps> = (props) => {
  const { 
    label, 
    value = "", 
    onChange,
    placeholder = "选择地理位置",
    ...rest 
  } = props;

  // Mock location data - in real implementation, this would come from API
  const locations = [
    { value: "", label: placeholder },
    { value: "beijing", label: "北京" },
    { value: "shanghai", label: "上海" },
    { value: "guangzhou", label: "广州" },
    { value: "shenzhen", label: "深圳" },
    { value: "chengdu", label: "成都" },
    { value: "hangzhou", label: "杭州" },
    { value: "nanjing", label: "南京" },
    { value: "wuhan", label: "武汉" },
    { value: "xian", label: "西安" },
    { value: "online", label: "仅在线服务" },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.currentTarget.value);
  };

  return (
    <chakra.div {...rest}>
      <VStack gap="2" align="stretch">
        <chakra.label fontSize="sm" fontWeight="medium" color="gray.700">
          {label}
        </chakra.label>
        
        <NativeSelect.Root>
          <NativeSelect.Field value={value} onChange={handleChange}>
            {locations.map((location) => (
              <option key={location.value} value={location.value}>
                {location.label}
              </option>
            ))}
          </NativeSelect.Field>
        </NativeSelect.Root>
      </VStack>
    </chakra.div>
  );
};

export { LocationFilter };