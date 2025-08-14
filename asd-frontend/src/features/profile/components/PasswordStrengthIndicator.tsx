import { chakra, VStack, HStack, Text } from "@chakra-ui/react";
import { FC } from "react";
import { LuCheck, LuX } from "react-icons/lu";
import { calculatePasswordStrength } from "./PasswordStrengthUtils";

interface PasswordStrengthIndicatorProps {
  password: string;
}

export const PasswordStrengthIndicator: FC<PasswordStrengthIndicatorProps> = ({ password }) => {
  const passwordStrength = calculatePasswordStrength(password);

  if (!password) return null;

  return (
    <VStack gap="2" align="stretch" mt="2">
      <HStack gap="1">
        {Array.from({ length: 5 }, (_, i) => (
          <chakra.div
            key={i}
            h="2px"
            flex="1"
            bg={i < passwordStrength.score ? passwordStrength.color : "gray.200"}
            borderRadius="full"
          />
        ))}
      </HStack>
      <Text fontSize="xs" color={passwordStrength.color} fontWeight="medium">
        密码强度: {passwordStrength.label}
      </Text>
    </VStack>
  );
};

interface PasswordMatchIndicatorProps {
  password: string;
  confirmPassword: string;
}

export const PasswordMatchIndicator: FC<PasswordMatchIndicatorProps> = ({ 
  password, 
  confirmPassword 
}) => {
  if (!confirmPassword) return null;

  const isMatch = confirmPassword === password;

  return (
    <HStack gap="1" mt="2">
      {isMatch ? 
        <LuCheck fontSize="sm" color="green.500" /> : 
        <LuX fontSize="sm" color="red.500" />
      }
      <Text
        fontSize="xs"
        color={isMatch ? "green.600" : "red.600"}
      >
        {isMatch ? "密码匹配" : "密码不匹配"}
      </Text>
    </HStack>
  );
};