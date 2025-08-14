import {
  chakra,
  Select,
  Badge,
  HStack,
  Text
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";

interface RoleSelectorProps extends Omit<HTMLChakraProps<"select">, 'onChange'> {
  value: 'admin' | 'member';
  onChange: (newRole: 'admin' | 'member') => void;
  disabled?: boolean;
  canPromoteToAdmin?: boolean;
  canDemoteToMember?: boolean;
  showLabels?: boolean;
}

const getRoleColor = (role: string) => {
  switch (role) {
    case 'owner':
      return 'red';
    case 'admin':
      return 'orange';
    case 'member':
      return 'blue';
    default:
      return 'gray';
  }
};

const getRoleLabel = (role: string) => {
  switch (role) {
    case 'owner':
      return '组织者';
    case 'admin':
      return '管理员';
    case 'member':
      return '成员';
    default:
      return role;
  }
};

const RoleSelector: FC<RoleSelectorProps> = (props) => {
  const {
    value,
    onChange,
    disabled = false,
    canPromoteToAdmin = true,
    canDemoteToMember = true,
    showLabels = false,
    ...rest
  } = props;

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = event.target.value as 'admin' | 'member';
    onChange(newRole);
  };

  if (showLabels) {
    return (
      <chakra.div {...rest}>
        <HStack gap="3" align="center">
          <Text fontSize="sm" color="gray.600" minW="16">
            当前角色:
          </Text>
          <Badge
            colorPalette={getRoleColor(value)}
            variant="subtle"
            size="sm"
          >
            {getRoleLabel(value)}
          </Badge>
          
          {!disabled && (canPromoteToAdmin || canDemoteToMember) && (
            <>
              <Text fontSize="sm" color="gray.600" minW="16">
                修改为:
              </Text>
              <Select
                value={value}
                onChange={handleChange}
                disabled={disabled}
                w="120px"
                size="sm"
              >
                {canDemoteToMember && (
                  <option value="member">成员</option>
                )}
                {canPromoteToAdmin && (
                  <option value="admin">管理员</option>
                )}
              </Select>
            </>
          )}
        </HStack>
      </chakra.div>
    );
  }

  return (
    <Select
      value={value}
      onChange={handleChange}
      disabled={disabled}
      {...rest}
    >
      {canDemoteToMember && (
        <option value="member">成员</option>
      )}
      {canPromoteToAdmin && (
        <option value="admin">管理员</option>
      )}
    </Select>
  );
};

export { RoleSelector };