import {
  HStack,
  Button
} from "@chakra-ui/react";
import type { FC } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { Link as RouterLink } from "react-router-dom";

const WorkspaceBackButton: FC = () => {
  return (
    <HStack mb="6">
      <Button
        as={RouterLink}
        to="/app/collaboration"
        size="sm"
        leftIcon={<FiArrowLeft />}
        variant="ghost"
      >
        返回合作中心
      </Button>
    </HStack>
  );
};

export { WorkspaceBackButton };