import {
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Badge,
  List,
  ListItem,
  ListIcon,
  Collapse,
  Button,
  Icon
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { 
  FiAlertTriangle, 
  FiAlertCircle, 
  FiInfo,
  FiChevronDown,
  FiChevronUp,
  FiUsers,
  FiCheckCircle
} from "react-icons/fi";
import type { CollaborationRisk } from "../types";

interface RiskAssessmentCardProps extends HTMLChakraProps<"div"> {
  risks: CollaborationRisk[];
  showDetails?: boolean;
  maxVisible?: number;
}

const RiskAssessmentCard: FC<RiskAssessmentCardProps> = (props) => {
  const { risks, showDetails = true, maxVisible, ...rest } = props;
  const [expandedRisks, setExpandedRisks] = useState<Set<number>>(new Set());

  const getRiskSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return FiAlertTriangle;
      case 'medium':
        return FiAlertCircle;
      case 'low':
        return FiInfo;
      default:
        return FiInfo;
    }
  };

  const getRiskSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'info';
    }
  };

  const getRiskTypeText = (riskType: string) => {
    switch (riskType) {
      case 'communication-gap':
        return '沟通缺失';
      case 'timeline-delay':
        return '时间延期';
      case 'goal-mismatch':
        return '目标偏差';
      case 'engagement-drop':
        return '参与度下降';
      default:
        return '未知风险';
    }
  };

  const getRiskSeverityText = (severity: string) => {
    switch (severity) {
      case 'high':
        return '高风险';
      case 'medium':
        return '中风险';
      case 'low':
        return '低风险';
      default:
        return '未知风险';
    }
  };

  const toggleRiskExpansion = (index: number) => {
    const newExpanded = new Set(expandedRisks);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRisks(newExpanded);
  };

  const displayRisks = maxVisible ? risks.slice(0, maxVisible) : risks;
  const hasMore = maxVisible && risks.length > maxVisible;

  if (risks.length === 0) {
    return (
      <Card p={6} {...rest}>
        <VStack gap={4}>
          <Icon as={FiCheckCircle} boxSize={12} color="green.500" />
          <VStack gap={2}>
            <Text fontWeight="bold" color="green.600">风险评估良好</Text>
            <Text fontSize="sm" color="gray.500" textAlign="center">
              当前协作中未发现明显风险，继续保持良好的协作状态
            </Text>
          </VStack>
        </VStack>
      </Card>
    );
  }

  return (
    <VStack align="stretch" gap={4} {...rest}>
      <HStack justify="space-between" align="center">
        <Heading size="md">风险评估</Heading>
        <Badge 
          colorScheme={risks.some(r => r.severity === 'high') ? 'red' : 
                     risks.some(r => r.severity === 'medium') ? 'orange' : 'blue'} 
          variant="subtle" 
          px={2} 
          py={1} 
          borderRadius="full"
        >
          {risks.length} 项风险
        </Badge>
      </HStack>

      <VStack align="stretch" gap={3}>
        {displayRisks.map((risk, index) => (
          <Card key={index} variant="outline" overflow="hidden">
            <Alert
              status={getRiskSeverityColor(risk.severity) as any}
              variant="subtle"
              alignItems="start"
              p={4}
            >
              <AlertIcon as={getRiskSeverityIcon(risk.severity)} mt={1} />
              
              <VStack align="stretch" flex={1} gap={2}>
                <HStack justify="space-between" align="start">
                  <VStack align="start" gap={1} flex={1}>
                    <AlertTitle fontSize="md" mb={0}>
                      {risk.description}
                    </AlertTitle>
                    <HStack gap={2}>
                      <Badge 
                        colorScheme="gray" 
                        variant="outline" 
                        size="sm"
                      >
                        {getRiskTypeText(risk.riskType)}
                      </Badge>
                      <Badge 
                        colorScheme={risk.severity === 'high' ? 'red' : risk.severity === 'medium' ? 'orange' : 'blue'} 
                        variant="solid" 
                        size="sm"
                      >
                        {getRiskSeverityText(risk.severity)}
                      </Badge>
                    </HStack>
                  </VStack>
                  
                  {showDetails && (risk.suggestedActions.length > 0 || risk.affectedMembers.length > 0) && (
                    <Button
                      size="sm"
                      variant="ghost"
                      rightIcon={expandedRisks.has(index) ? <FiChevronUp /> : <FiChevronDown />}
                      onClick={() => toggleRiskExpansion(index)}
                    >
                      {expandedRisks.has(index) ? '收起' : '详情'}
                    </Button>
                  )}
                </HStack>

                {showDetails && (
                  <Collapse in={expandedRisks.has(index)}>
                    <VStack align="stretch" gap={3} pt={3}>
                      {/* 建议措施 */}
                      {risk.suggestedActions.length > 0 && (
                        <VStack align="stretch" gap={2}>
                          <Text fontSize="sm" fontWeight="bold">建议措施：</Text>
                          <List spacing={1}>
                            {risk.suggestedActions.map((action, actionIndex) => (
                              <ListItem key={actionIndex} fontSize="sm">
                                <ListIcon as={FiCheckCircle} color="green.500" />
                                {action}
                              </ListItem>
                            ))}
                          </List>
                        </VStack>
                      )}

                      {/* 受影响成员 */}
                      {risk.affectedMembers.length > 0 && (
                        <VStack align="stretch" gap={2}>
                          <HStack gap={2}>
                            <Icon as={FiUsers} boxSize={4} color="gray.500" />
                            <Text fontSize="sm" fontWeight="bold">
                              受影响成员 ({risk.affectedMembers.length} 人)
                            </Text>
                          </HStack>
                          <HStack wrap="wrap" gap={1}>
                            {risk.affectedMembers.map((memberId, memberIndex) => (
                              <Badge
                                key={memberIndex}
                                variant="outline"
                                colorScheme="gray"
                                size="sm"
                              >
                                成员-{memberId.slice(-4)}
                              </Badge>
                            ))}
                          </HStack>
                        </VStack>
                      )}
                    </VStack>
                  </Collapse>
                )}
              </VStack>
            </Alert>
          </Card>
        ))}
      </VStack>

      {/* Show More Indicator */}
      {hasMore && (
        <Card variant="outline" p={4}>
          <HStack justify="center">
            <Text fontSize="sm" color="gray.500">
              还有 {risks.length - maxVisible!} 项风险未显示
            </Text>
          </HStack>
        </Card>
      )}
    </VStack>
  );
};

export { RiskAssessmentCard };