import { chakra, Card, Text, VStack, HStack, Icon, Button, Badge } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiUser, FiBookOpen, FiHeart, FiTarget, FiEdit3, FiPlus } from "react-icons/fi";
import type { ChildProfileInfo } from "../types";

interface ChildProfileInfoProps extends HTMLChakraProps<"div"> {
  childProfiles: ChildProfileInfo[];
  onEdit: (childId: string) => void;
  onAdd: () => void;
  isLoading?: boolean;
}

const ChildProfileInfo: FC<ChildProfileInfoProps> = (props) => {
  const { childProfiles, onEdit, onAdd, isLoading = false, ...rest } = props;

  const getGenderText = (gender: string) => {
    switch (gender) {
      case "male":
        return "男";
      case "female":
        return "女";
      case "other":
        return "其他";
      default:
        return "未设置";
    }
  };

  return (
    <Card.Root {...rest}>
      <Card.Header>
        <HStack justify="space-between">
          <Text fontSize="lg" fontWeight="bold">儿童档案</Text>
          <Button
            size="sm"
            variant="outline"
            onClick={onAdd}
            disabled={isLoading}
          >
            <Icon asChild><FiPlus /></Icon>
            添加档案
          </Button>
        </HStack>
      </Card.Header>
      
      <Card.Body>
        {childProfiles.length === 0 ? (
          <VStack gap="4" py="8" align="center">
            <Icon asChild boxSize="12" color="fg.muted">
              <FiUser />
            </Icon>
            <VStack gap="2" align="center">
              <Text color="fg.muted">暂无儿童档案</Text>
              <Text fontSize="sm" color="fg.muted">
                点击"添加档案"为您的孩子创建个人档案
              </Text>
            </VStack>
          </VStack>
        ) : (
          <VStack gap="6">
            {childProfiles.map((child) => (
              <Card.Root key={child.id} variant="outline">
                <Card.Header>
                  <HStack justify="space-between">
                    <HStack gap="3">
                      <Icon asChild color="blue.500">
                        <FiUser />
                      </Icon>
                      <VStack align="start" gap="1">
                        <Text fontWeight="bold">{child.name}</Text>
                        <HStack gap="2">
                          <Badge size="sm" variant="subtle">
                            {child.age}岁
                          </Badge>
                          <Badge size="sm" variant="subtle" colorPalette="purple">
                            {getGenderText(child.gender)}
                          </Badge>
                        </HStack>
                      </VStack>
                    </HStack>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEdit(child.id)}
                      disabled={isLoading}
                    >
                      <Icon asChild>
                        <FiEdit3 />
                      </Icon>
                    </Button>
                  </HStack>
                </Card.Header>

                <Card.Body>
                  <VStack align="start" gap="3">
                    {/* School Info */}
                    {(child.grade || child.school) && (
                      <HStack gap="3">
                        <Icon asChild color="fg.muted">
                          <FiBookOpen />
                        </Icon>
                        <VStack align="start" gap="1">
                          <Text fontSize="sm">学校信息</Text>
                          <Text fontSize="sm" color="fg.muted">
                            {child.school && `${child.school}`}
                            {child.grade && ` - ${child.grade}`}
                          </Text>
                        </VStack>
                      </HStack>
                    )}

                    {/* Interests */}
                    {child.interests && child.interests.length > 0 && (
                      <VStack align="start" gap="2" w="full">
                        <HStack gap="3">
                          <Icon asChild color="fg.muted">
                            <FiHeart />
                          </Icon>
                          <Text fontSize="sm">兴趣爱好</Text>
                        </HStack>
                        <HStack gap="2" flexWrap="wrap" ml="6">
                          {child.interests.map((interest, index) => (
                            <Badge key={index} size="sm" variant="subtle" colorPalette="green">
                              {interest}
                            </Badge>
                          ))}
                        </HStack>
                      </VStack>
                    )}

                    {/* Goals */}
                    {child.goals && (
                      <HStack gap="3" align="start">
                        <Icon asChild color="fg.muted" mt="1">
                          <FiTarget />
                        </Icon>
                        <VStack align="start" gap="1">
                          <Text fontSize="sm">培养目标</Text>
                          <Text fontSize="sm" color="fg.muted">
                            {child.goals}
                          </Text>
                        </VStack>
                      </HStack>
                    )}

                    {/* Special Needs */}
                    {child.specialNeeds && (
                      <chakra.div w="full" pt="2" borderTop="1px" borderColor="border.muted">
                        <VStack align="start" gap="1">
                          <Text fontSize="sm" fontWeight="medium">特殊需求</Text>
                          <Text fontSize="sm" color="fg.muted">
                            {child.specialNeeds}
                          </Text>
                        </VStack>
                      </chakra.div>
                    )}
                  </VStack>
                </Card.Body>
              </Card.Root>
            ))}
          </VStack>
        )}
      </Card.Body>
    </Card.Root>
  );
};

export default ChildProfileInfo;