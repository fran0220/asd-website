import { 
  chakra, Card, Text, VStack, HStack, Icon, Button, Badge, Progress
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiFileText, FiUpload, FiCheck, FiClock, FiX } from "react-icons/fi";

export interface CertificationDocument {
  id: string;
  name: string;
  type: "education" | "license" | "experience" | "portfolio";
  status: "pending" | "approved" | "rejected" | "expired";
  uploadDate: string;
  expiryDate?: string;
  fileUrl?: string;
  notes?: string;
}

export interface CertificationStatusData {
  overallStatus: "incomplete" | "pending" | "approved" | "rejected" | "expired";
  documents: CertificationDocument[];
  approvalDate?: string;
  expiryDate?: string;
  feedback?: string;
}

interface CertificationStatusProps extends HTMLChakraProps<"div"> {
  certification: CertificationStatusData | null;
  onUpload: () => void;
  onResubmit: () => void;
  isLoading?: boolean;
}

const statusConfig = {
  incomplete: { 
    label: "待完善", 
    color: "gray", 
    icon: FiClock,
    description: "请上传必要的认证材料"
  },
  pending: { 
    label: "审核中", 
    color: "blue", 
    icon: FiClock,
    description: "您的材料正在审核中，请耐心等待"
  },
  approved: { 
    label: "已认证", 
    color: "green", 
    icon: FiCheck,
    description: "您的专业资格已通过认证"
  },
  rejected: { 
    label: "未通过", 
    color: "red", 
    icon: FiX,
    description: "请根据反馈意见重新提交材料"
  },
  expired: { 
    label: "已过期", 
    color: "orange", 
    icon: FiClock,
    description: "您的认证已过期，请重新提交材料"
  }
};

const documentTypeLabels = {
  education: "学历证明",
  license: "执业许可",
  experience: "工作经历",
  portfolio: "作品集"
};

const CertificationStatus: FC<CertificationStatusProps> = (props) => {
  const { certification, onUpload, onResubmit, isLoading = false, ...rest } = props;

  if (!certification) {
    // Show empty state for first-time setup
    return (
      <Card.Root {...rest}>
        <Card.Header>
          <HStack justify="space-between">
            <Text fontSize="lg" fontWeight="bold">专业认证</Text>
            <Button
              size="sm"
              colorPalette="blue"
              onClick={onUpload}
              disabled={isLoading}
            >
              <Icon asChild><FiUpload /></Icon>
              开始认证
            </Button>
          </HStack>
        </Card.Header>
        
        <Card.Body>
          <VStack gap="4" align="center" py="8">
            <Icon asChild color="fg.muted" size="2xl">
              <FiFileText />
            </Icon>
            <VStack gap="2" align="center">
              <Text fontSize="lg" fontWeight="medium">完成专业认证</Text>
              <Text color="fg.muted" textAlign="center">
                上传您的学历证明、执业许可等材料完成专业认证，提升服务可信度
              </Text>
            </VStack>
          </VStack>
        </Card.Body>
      </Card.Root>
    );
  }

  const statusInfo = statusConfig[certification.overallStatus];
  const completedDocs = certification.documents.filter(doc => doc.status === "approved").length;
  const totalDocs = certification.documents.length;
  const progressValue = totalDocs > 0 ? (completedDocs / totalDocs) * 100 : 0;

  return (
    <Card.Root {...rest}>
      <Card.Header>
        <HStack justify="space-between">
          <Text fontSize="lg" fontWeight="bold">专业认证</Text>
          <HStack gap="2">
            <Badge 
              colorPalette={statusInfo.color}
              variant="subtle"
            >
              <Icon asChild><statusInfo.icon /></Icon>
              {statusInfo.label}
            </Badge>
            {(certification.overallStatus === "rejected" || certification.overallStatus === "expired") && (
              <Button
                size="sm"
                colorPalette="blue"
                onClick={onResubmit}
                disabled={isLoading}
              >
                <Icon asChild><FiUpload /></Icon>
                重新提交
              </Button>
            )}
            {certification.overallStatus === "incomplete" && (
              <Button
                size="sm"
                colorPalette="blue"
                onClick={onUpload}
                disabled={isLoading}
              >
                <Icon asChild><FiUpload /></Icon>
                补充材料
              </Button>
            )}
          </HStack>
        </HStack>
      </Card.Header>
      
      <Card.Body>
        <VStack gap="4" align="stretch">
          {/* Overall Status */}
          <VStack align="start" gap="2">
            <Text color="fg.muted" fontSize="sm">
              {statusInfo.description}
            </Text>
            
            {/* Progress Bar for Pending/Incomplete */}
            {(certification.overallStatus === "pending" || certification.overallStatus === "incomplete") && (
              <VStack align="start" gap="1" w="full">
                <HStack justify="space-between" w="full">
                  <Text fontSize="sm" color="fg.muted">
                    已完成 {completedDocs} / {totalDocs} 项材料
                  </Text>
                  <Text fontSize="sm" color="fg.muted">
                    {Math.round(progressValue)}%
                  </Text>
                </HStack>
                <Progress.Root value={progressValue} w="full" size="sm">
                  <Progress.Track>
                    <Progress.Range />
                  </Progress.Track>
                </Progress.Root>
              </VStack>
            )}
            
            {/* Approval/Expiry Info */}
            {certification.approvalDate && (
              <Text fontSize="sm" color="fg.muted">
                认证日期: {new Date(certification.approvalDate).toLocaleDateString('zh-CN')}
              </Text>
            )}
            {certification.expiryDate && (
              <Text fontSize="sm" color="fg.muted">
                有效期至: {new Date(certification.expiryDate).toLocaleDateString('zh-CN')}
              </Text>
            )}
          </VStack>

          {/* Feedback Message */}
          {certification.feedback && certification.overallStatus === "rejected" && (
            <chakra.div p="3" bg="red.50" borderLeft="3px solid" borderColor="red.500" borderRadius="md">
              <Text fontSize="sm" fontWeight="medium" color="red.700" mb="1">审核意见</Text>
              <Text fontSize="sm" color="red.600">{certification.feedback}</Text>
            </chakra.div>
          )}

          {/* Documents List */}
          {certification.documents.length > 0 && (
            <VStack align="start" gap="3">
              <Text fontSize="sm" fontWeight="medium">认证材料</Text>
              {certification.documents.map((doc) => (
                <HStack key={doc.id} justify="space-between" p="3" bg="bg.muted" borderRadius="md" w="full">
                  <HStack gap="3">
                    <Icon asChild color="fg.muted">
                      <FiFileText />
                    </Icon>
                    <VStack align="start" gap="0">
                      <Text fontSize="sm" fontWeight="medium">{documentTypeLabels[doc.type]}</Text>
                      <Text fontSize="xs" color="fg.muted">{doc.name}</Text>
                      {doc.notes && (
                        <Text fontSize="xs" color="fg.muted">{doc.notes}</Text>
                      )}
                    </VStack>
                  </HStack>
                  <VStack align="end" gap="0">
                    <Badge 
                      size="sm"
                      colorPalette={
                        doc.status === "approved" ? "green" : 
                        doc.status === "rejected" ? "red" : 
                        doc.status === "expired" ? "orange" : "blue"
                      }
                      variant="subtle"
                    >
                      {doc.status === "approved" && "已通过"}
                      {doc.status === "rejected" && "未通过"}
                      {doc.status === "pending" && "待审核"}
                      {doc.status === "expired" && "已过期"}
                    </Badge>
                    <Text fontSize="xs" color="fg.muted">
                      {new Date(doc.uploadDate).toLocaleDateString('zh-CN')}
                    </Text>
                  </VStack>
                </HStack>
              ))}
            </VStack>
          )}
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};

export default CertificationStatus;