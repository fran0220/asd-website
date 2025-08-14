import { chakra, VStack, HStack, Slider } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";

interface RangeFilterProps extends Omit<HTMLChakraProps<"div">, "onChange"> {
  label: string;
  min: number;
  max: number;
  step?: number;
  value?: [number, number];
  onChange: (value: [number, number]) => void;
  formatValue?: (value: number) => string;
}

const RangeFilter: FC<RangeFilterProps> = (props) => {
  const { 
    label, 
    min, 
    max, 
    step = 1,
    value = [min, max], 
    onChange,
    formatValue = (val) => val.toString(),
    ...rest 
  } = props;

  const handleChange = (details: { value: number[] }) => {
    const rangeValue: [number, number] = [details.value[0], details.value[1]];
    onChange(rangeValue);
  };

  return (
    <chakra.div {...rest}>
      <VStack gap="3" align="stretch">
        <HStack justify="space-between">
          <chakra.label fontSize="sm" fontWeight="medium" color="gray.700">
            {label}
          </chakra.label>
          <chakra.span fontSize="sm" color="gray.500">
            {formatValue(value[0])} - {formatValue(value[1])}
          </chakra.span>
        </HStack>
        
        <Slider.Root
          value={value}
          onValueChange={handleChange}
          min={min}
          max={max}
          step={step}
        >
          <Slider.Control>
            <Slider.Track>
              <Slider.Range />
            </Slider.Track>
            <Slider.Thumbs />
          </Slider.Control>
        </Slider.Root>
      </VStack>
    </chakra.div>
  );
};

export { RangeFilter };