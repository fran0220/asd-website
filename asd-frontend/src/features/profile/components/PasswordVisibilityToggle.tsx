import { Button } from "@chakra-ui/react";
import { FC } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";

interface PasswordVisibilityToggleProps {
  isVisible: boolean;
  onToggle: () => void;
}

const PasswordVisibilityToggle: FC<PasswordVisibilityToggleProps> = ({ isVisible, onToggle }) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      position="absolute"
      right="2"
      onClick={onToggle}
      type="button"
    >
      {isVisible ? <LuEyeOff /> : <LuEye />}
    </Button>
  );
};

export default PasswordVisibilityToggle;