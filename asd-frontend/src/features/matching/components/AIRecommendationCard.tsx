import {
  Card,
  CardBody,
  CardHeader,
  Box,
  HStack,
  VStack,
  Text,
  Avatar,
  Badge,
  Button,
  Collapsible,
  Progress,
  IconButton,
  Flex,
  Tooltip,
  useDisclosure
} from "@chakra-ui/react";
import { 
  ChatIcon, 
  ChevronDownIcon, 
  ChevronUpIcon,
  StarIcon,
  LocationIcon,
  TimeIcon,
  MoneyIcon
} from "react-icons/ai";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import type { 
  ProfessionalCard, 
  ParentNeedCard, 
  UserRole 
} from "../types";

interface AIReasoning {
  professionalId: string;
  score: number;
  reasons: string[];
  matchFactors: {
    specialization: number;
    availability: number;
    location: number;
    experience: number;
    reviews: number;
  };
}

interface AIRecommendationCardProps extends HTMLChakraProps<"div"> {
  data: ProfessionalCard | ParentNeedCard;
  userRole: UserRole;
  reasoning?: AIReasoning;
  layout?: 'vertical' | 'horizontal';
  onClick?: () => void;
  onChatClick?: (targetUser: { id: string; name: string; avatar: string; role: UserRole }) => void;
}

const AIRecommendationCard: FC<AIRecommendationCardProps> = (props) => {
  const {
    data,
    userRole,
    reasoning,
    layout = 'vertical',
    onClick,
    onChatClick,
    ...rest
  } = props;

  const { isOpen: showReasoning, onToggle: toggleReasoning } = useDisclosure();

  const isProfessionalCard = (data: ProfessionalCard | ParentNeedCard): data is ProfessionalCard => {
    return 'name' in data && 'specialties' in data;
  };

  const isParentNeedCard = (data: ProfessionalCard | ParentNeedCard): data is ParentNeedCard => {
    return 'parentName' in data && 'needTitle' in data;
  };

  const handleChatClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (isProfessionalCard(data)) {
      onChatClick?.({
        id: data.id,
        name: data.name,
        avatar: data.avatar,
        role: 'professional'
      });
    } else if (isParentNeedCard(data)) {
      onChatClick?.({
        id: data.parentId || data.id,
        name: data.parentName,
        avatar: data.parentAvatar || '',
        role: 'parent'
      });
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 0.8) return 'green';
    if (score >= 0.6) return 'blue';
    if (score >= 0.4) return 'yellow';
    return 'red';
  };

  const formatMatchFactor = (factor: keyof AIReasoning['matchFactors'], value: number) => {
    const labels = {
      specialization: '专业匹配',
      availability: '时间匹配',
      location: '地点匹配',
      experience: '经验匹配',
      reviews: '评价匹配'
    };
    return { label: labels[factor], value: Math.round(value * 100) };
  };

  const CardContent = () => (
    <>
      <CardHeader pb={2}>
        <HStack justify="space-between" align="flex-start">
          <HStack spacing={3}>
            {isProfessionalCard(data) ? (
              <Avatar 
                src={data.avatar} 
                name={data.name}
                size="md"
              />
            ) : (
              <Avatar 
                src={data.parentAvatar} 
                name={data.parentName}
                size="md"
              />
            )}
            
            <VStack align="start" gap={1}>
              <HStack>
                <Text fontWeight="bold" fontSize="md">
                  {isProfessionalCard(data) ? data.name : data.parentName}
                </Text>
                {reasoning && (
                  <Badge 
                    colorScheme={getMatchScoreColor(reasoning.score)}
                    fontSize="xs"
                  >
                    匹配度 {Math.round(reasoning.score * 100)}%
                  </Badge>
                )}
              </HStack>
              
              <Text fontSize="sm" color="gray.600" noOfLines={1}>
                {isProfessionalCard(data) 
                  ? data.specialties.join(' · ')
                  : data.needTitle
                }
              </Text>
            </VStack>
          </HStack>

          <VStack gap={1} align="end">
            <Button
              size="sm"
              colorScheme="blue"
              leftIcon={<ChatIcon />}
              onClick={handleChatClick}
            >
              联系
            </Button>
            {reasoning && (
              <Button
                size="xs"
                variant="ghost"
                leftIcon={showReasoning ? <ChevronUpIcon /> : <ChevronDownIcon />}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleReasoning();
                }}
              >
                AI推荐理由
              </Button>
            )}
          </VStack>
        </HStack>
      </CardHeader>

      <CardBody pt={0}>
        <VStack gap={4} align="stretch">
          {/* Basic Info */}
          <VStack gap={2} align="stretch">
            <HStack spacing={4} fontSize="sm" color="gray.600">
              <HStack>
                <LocationIcon />
                <Text>{data.location}</Text>
              </HStack>
              
              {isProfessionalCard(data) && (
                <>
                  <HStack>
                    <MoneyIcon />
                    <Text>¥{data.hourlyRate}/小时</Text>
                  </HStack>
                  {data.rating && (
                    <HStack>
                      <StarIcon color="yellow.400" />
                      <Text>{data.rating.toFixed(1)}</Text>
                    </HStack>
                  )}
                  <HStack>
                    <TimeIcon />
                    <Text>{data.experience}年经验</Text>
                  </HStack>
                </>
              )}
              
              {isParentNeedCard(data) && (
                <>
                  <HStack>
                    <MoneyIcon />
                    <Text>预算¥{data.budget}</Text>
                  </HStack>
                  <HStack>
                    <TimeIcon />
                    <Badge 
                      size="sm" 
                      colorScheme={
                        data.urgency === 'high' ? 'red' : 
                        data.urgency === 'medium' ? 'yellow' : 'green'
                      }
                    >
                      {data.urgency === 'high' ? '紧急' : 
                       data.urgency === 'medium' ? '一般' : '不急'}
                    </Badge>
                  </HStack>
                </>
              )}
            </HStack>

            {isParentNeedCard(data) && data.description && (
              <Text fontSize="sm" color="gray.700" noOfLines={2}>
                {data.description}
              </Text>
            )}
          </VStack>

          {/* AI Reasoning Details */}
          {reasoning && (
            <Collapsible open={showReasoning}>
              <Box 
                p={3} 
                bg="blue.50" 
                borderRadius="md" 
                border="1px"
                borderColor="blue.100"
              >
                <VStack gap={3} align="stretch">
                  <Text fontSize="sm" fontWeight="semibold" color="blue.800">
                    AI推荐理由
                  </Text>
                  
                  {/* Match Factors */}
                  <VStack gap={2} align="stretch">
                    {Object.entries(reasoning.matchFactors).map(([factor, value]) => {
                      const { label, value: percentage } = formatMatchFactor(
                        factor as keyof AIReasoning['matchFactors'], 
                        value
                      );
                      return (
                        <HStack key={factor} justify="space-between">
                          <Text fontSize="xs" color="gray.700">{label}</Text>
                          <HStack spacing={2}>
                            <Progress 
                              value={percentage} 
                              size="sm" 
                              w="60px"
                              colorScheme={getMatchScoreColor(value)}
                            />
                            <Text fontSize="xs" color="gray.600" minW="35px">
                              {percentage}%
                            </Text>
                          </HStack>
                        </HStack>
                      );
                    })}
                  </VStack>

                  {/* Reasons */}
                  {reasoning.reasons.length > 0 && (
                    <VStack gap={1} align="stretch">
                      <Text fontSize="xs" fontWeight="semibold" color="blue.700">
                        详细分析
                      </Text>
                      {reasoning.reasons.map((reason, index) => (
                        <Text key={index} fontSize="xs" color="gray.700">
                          • {reason}
                        </Text>
                      ))}
                    </VStack>
                  )}
                </VStack>
              </Box>
            </Collapsible>
          )}
        </VStack>
      </CardBody>
    </>
  );

  if (layout === 'horizontal') {
    return (
      <Card
        variant="outline"
        cursor="pointer"
        _hover={{ shadow: "md", borderColor: "blue.200" }}
        onClick={onClick}
        {...rest}
      >
        <Flex>
          <CardContent />
        </Flex>
      </Card>
    );
  }

  return (
    <Card
      variant="outline"
      cursor="pointer"
      _hover={{ shadow: "md", borderColor: "blue.200" }}
      onClick={onClick}
      {...rest}
    >
      <CardContent />
    </Card>
  );
};

export { AIRecommendationCard };