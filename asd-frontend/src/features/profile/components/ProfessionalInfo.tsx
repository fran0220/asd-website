import { Card, Text, VStack, HStack, Icon, Button, Badge } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiBriefcase, FiAward, FiClock, FiDollarSign, FiGlobe, FiEdit3 } from "react-icons/fi";
import type { ProfessionalInfo } from "../types";

interface ProfessionalInfoProps extends HTMLChakraProps<"div"> {
  professionalInfo: ProfessionalInfo | null;
  onEdit: () => void;
  onManageCertification: () => void;
  isLoading?: boolean;
}

const ProfessionalInfo: FC<ProfessionalInfoProps> = (props) => {
  const { professionalInfo, onEdit, onManageCertification, isLoading = false, ...rest } = props;

  if (!professionalInfo) {
    return null;
  }

  const getCertificationStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "green";
      case "pending":
        return "yellow";
      case "rejected":
        return "red";
      default:
        return "gray";
    }
  };

  const getCertificationStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "已认证";
      case "pending":
        return "审核中";
      case "rejected":
        return "未通过";
      default:
        return "未知状态";
    }
  };

  return (
    <Card.Root {...rest}>
      <Card.Header>
        <HStack justify="space-between">
          <Text fontSize="lg" fontWeight="bold">专业信息</Text>
          <HStack gap="2">
            <Button
              size="sm"
              variant="outline"
              onClick={onManageCertification}
              disabled={isLoading}
            >
              <Icon asChild><FiAward /></Icon>
              认证管理
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onEdit}
              disabled={isLoading}
            >
              <Icon asChild><FiEdit3 /></Icon>
              编辑
            </Button>
          </HStack>
        </HStack>
      </Card.Header>
      
      <Card.Body>
        <VStack align="start" gap="4">
          {/* Certification Status */}
          <HStack gap="3" w="full">
            <Icon asChild color="fg.muted">
              <FiAward />
            </Icon>
            <VStack align="start" gap="1">
              <Text>认证状态</Text>
              <Badge 
                colorPalette={getCertificationStatusColor(professionalInfo.certificationStatus)}
                size="sm"
              >
                {getCertificationStatusText(professionalInfo.certificationStatus)}
              </Badge>
            </VStack>
          </HStack>

          {/* Profession */}
          <HStack gap="3" w="full">
            <Icon asChild color="fg.muted">
              <FiBriefcase />
            </Icon>
            <VStack align="start" gap="1">
              <Text>专业领域</Text>
              <Text color="fg.muted">{professionalInfo.profession}</Text>
            </VStack>
          </HStack>

          {/* Specialization */}
          {professionalInfo.specialization && professionalInfo.specialization.length > 0 && (
            <VStack align="start" gap="2" w="full">
              <Text>专业方向</Text>
              <HStack gap="2" flexWrap="wrap">
                {professionalInfo.specialization.map((spec, index) => (
                  <Badge key={index} variant="subtle" colorPalette="blue">
                    {spec}
                  </Badge>
                ))}
              </HStack>
            </VStack>
          )}

          {/* Experience */}
          <HStack gap="3" w="full">
            <Icon asChild color="fg.muted">
              <FiClock />
            </Icon>
            <VStack align="start" gap="1">
              <Text>工作经验</Text>
              <Text color="fg.muted">{professionalInfo.experience} 年</Text>
            </VStack>
          </HStack>

          {/* Hourly Rate */}
          {professionalInfo.hourlyRate && (
            <HStack gap="3" w="full">
              <Icon asChild color="fg.muted">
                <FiDollarSign />
              </Icon>
              <VStack align="start" gap="1">
                <Text>咨询费用</Text>
                <Text color="fg.muted">¥{professionalInfo.hourlyRate}/小时</Text>
              </VStack>
            </HStack>
          )}

          {/* Service Mode */}
          <HStack gap="3" w="full">
            <Icon asChild color="fg.muted">
              <FiGlobe />
            </Icon>
            <VStack align="start" gap="1">
              <Text>服务方式</Text>
              <Badge variant="subtle" colorPalette="green">
                {professionalInfo.serviceMode === "online" && "线上服务"}
                {professionalInfo.serviceMode === "offline" && "线下服务"}
                {professionalInfo.serviceMode === "both" && "线上+线下"}
              </Badge>
            </VStack>
          </HStack>

          {/* Availability */}
          {professionalInfo.availability && (
            <VStack align="start" gap="2" w="full">
              <Text>可服务时间</Text>
              <Text color="fg.muted" fontSize="sm">
                {professionalInfo.availability}
              </Text>
            </VStack>
          )}
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};

export default ProfessionalInfo;