import {
  CheckboxGroup,
  Fieldset,
  Checkbox,
  VStack,
  Text,
  Box
} from "@chakra-ui/react";
import type { FC } from "react";
import { SPECIALIZATIONS } from "../../types";

interface SpecializationSelectorProps {
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
  isDisabled?: boolean;
}

export const SpecializationSelector: FC<SpecializationSelectorProps> = ({
  value,
  onChange,
  error,
  isDisabled = false
}) => {
  return (
    <Fieldset.Root invalid={!!error} disabled={isDisabled}>
      <Fieldset.Legend fontSize="sm" fontWeight="600" mb="3">
        Professional Specializations *
      </Fieldset.Legend>
      
      <CheckboxGroup
        value={value}
        onValueChange={onChange}
        invalid={!!error}
      >
        <Fieldset.Content>
          <VStack align="stretch" gap="2" pl="1">
            {SPECIALIZATIONS.map((specialization) => (
              <Checkbox.Root 
                key={specialization} 
                value={specialization}
                size="sm"
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label fontSize="sm">
                  {specialization}
                </Checkbox.Label>
              </Checkbox.Root>
            ))}
          </VStack>
        </Fieldset.Content>
      </CheckboxGroup>

      {error && (
        <Fieldset.ErrorText mt="2" fontSize="sm">
          {error}
        </Fieldset.ErrorText>
      )}

      <Box mt="2">
        <Text fontSize="xs" color="gray.600">
          Select at least one specialization that matches your expertise.
        </Text>
      </Box>
    </Fieldset.Root>
  );
};