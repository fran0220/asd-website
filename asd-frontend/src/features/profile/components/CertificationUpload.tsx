import { 
  Dialog, Button, VStack, HStack, Input, Text, Alert,
  Portal, CloseButton, Select, Textarea
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import { useRef, useState } from "react";
import { FiUpload, FiFile, FiX } from "react-icons/fi";
import { Icon } from "@chakra-ui/react";
import type { CertificationDocument } from "./CertificationStatus";

interface CertificationUploadData {
  type: CertificationDocument["type"];
  name: string;
  notes?: string;
  file: File | null;
}

interface CertificationUploadProps extends Omit<HTMLChakraProps<"div">, "onSubmit"> {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CertificationUploadData) => Promise<void>;
  existingDocuments?: CertificationDocument[];
  isLoading?: boolean;
}

const documentTypeOptions = [
  { value: "education", label: "学历证明" },
  { value: "license", label: "执业许可" },
  { value: "experience", label: "工作经历" },
  { value: "portfolio", label: "作品集" }
] as const;

const CertificationUpload: FC<CertificationUploadProps> = (props) => {
  const { isOpen, onClose, onSubmit, existingDocuments = [], isLoading = false } = props;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CertificationUploadData>({
    defaultValues: {
      type: "education",
      name: "",
      notes: "",
      file: null
    }
  });

  const selectedType = watch("type");

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png", 
      "image/jpg",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];
    
    if (!allowedTypes.includes(file.type)) {
      setUploadError("请选择PDF、图片或Word文档文件");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("文件大小不能超过10MB");
      return;
    }

    setSelectedFile(file);
    setValue("file", file);
    
    // Auto-fill document name if empty
    if (!watch("name")) {
      const fileName = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
      setValue("name", fileName);
    }
  };

  const handleFormSubmit = async (data: CertificationUploadData) => {
    if (!selectedFile) {
      setUploadError("请选择要上传的文件");
      return;
    }

    // Check for duplicate document types
    const existingType = existingDocuments.find(doc => 
      doc.type === data.type && doc.status !== "rejected"
    );
    if (existingType) {
      setUploadError(`您已上传过${documentTypeOptions.find(opt => opt.value === data.type)?.label}，如需更新请先删除现有文档`);
      return;
    }

    try {
      await onSubmit({
        ...data,
        file: selectedFile
      });
      handleClose();
    } catch (error) {
      console.error("Certification upload failed:", error);
    }
  };

  const handleClose = () => {
    reset();
    setSelectedFile(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  const handleSelectFile = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setValue("file", null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getDocumentDescription = (type: CertificationDocument["type"]) => {
    switch (type) {
      case "education":
        return "请上传毕业证书、学位证书或相关学历证明文件";
      case "license":
        return "请上传执业资格证书、专业许可证或行业认证证书";
      case "experience":
        return "请上传工作证明、推荐信或职业经历相关文档";
      case "portfolio":
        return "请上传代表作品、项目案例或作品集文档";
      default:
        return "";
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => !details.open && handleClose()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW="md" mx="4">
            <Dialog.Header>
              <Dialog.Title>上传认证材料</Dialog.Title>
            </Dialog.Header>
            
            <Dialog.Body>
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <VStack gap="4" align="stretch">
                  {/* Show upload error */}
                  {uploadError && (
                    <Alert.Root status="error">
                      <Alert.Indicator />
                      <Alert.Content>
                        <Alert.Description>{uploadError}</Alert.Description>
                      </Alert.Content>
                    </Alert.Root>
                  )}

                  {/* Document Type */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">材料类型 *</Text>
                    <Select.Root 
                      collection={{ 
                        items: documentTypeOptions as any,
                        itemToString: (item: any) => item ? item.label : "",
                        itemToValue: (item: any) => item ? item.value : ""
                      }}
                    >
                      <Select.Trigger>
                        <Select.ValueText 
                          placeholder="请选择材料类型"
                          {...register("type", { required: "请选择材料类型" })}
                        />
                      </Select.Trigger>
                      <Select.Content>
                        {documentTypeOptions.map((option) => (
                          <Select.Item key={option.value} item={option}>
                            {option.label}
                          </Select.Item>
                        ))}
                      </Select.Content>
                    </Select.Root>
                    {errors.type && (
                      <Text fontSize="xs" color="red.500">{errors.type.message}</Text>
                    )}
                    {selectedType && (
                      <Text fontSize="xs" color="fg.muted">
                        {getDocumentDescription(selectedType)}
                      </Text>
                    )}
                  </VStack>

                  {/* Document Name */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">文档名称 *</Text>
                    <Input
                      {...register("name", { 
                        required: "请输入文档名称",
                        maxLength: { value: 100, message: "文档名称不能超过100个字符" }
                      })}
                      placeholder="请输入文档名称"
                      disabled={isLoading}
                      borderColor={errors.name ? "red.500" : "border"}
                    />
                    {errors.name && (
                      <Text fontSize="xs" color="red.500">{errors.name.message}</Text>
                    )}
                  </VStack>

                  {/* File Upload */}
                  <VStack align="start" gap="2">
                    <Text fontSize="sm" fontWeight="medium">选择文件 *</Text>
                    
                    {!selectedFile ? (
                      <Button
                        variant="outline"
                        onClick={handleSelectFile}
                        disabled={isLoading}
                        w="full"
                        h="auto"
                        p="4"
                        borderStyle="dashed"
                        borderWidth="2px"
                        _hover={{ bg: "bg.muted" }}
                      >
                        <VStack gap="2">
                          <Icon asChild color="fg.muted"><FiUpload /></Icon>
                          <VStack gap="0">
                            <Text fontSize="sm">点击选择文件</Text>
                            <Text fontSize="xs" color="fg.muted">
                              支持 PDF、JPG、PNG、Word 格式，最大 10MB
                            </Text>
                          </VStack>
                        </VStack>
                      </Button>
                    ) : (
                      <HStack 
                        p="3" 
                        border="1px solid" 
                        borderColor="border" 
                        borderRadius="md" 
                        w="full"
                        justify="space-between"
                      >
                        <HStack gap="2">
                          <Icon asChild color="blue.500"><FiFile /></Icon>
                          <VStack align="start" gap="0">
                            <Text fontSize="sm" fontWeight="medium">
                              {selectedFile.name}
                            </Text>
                            <Text fontSize="xs" color="fg.muted">
                              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </Text>
                          </VStack>
                        </HStack>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleRemoveFile}
                          disabled={isLoading}
                        >
                          <Icon asChild><FiX /></Icon>
                        </Button>
                      </HStack>
                    )}

                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={handleFileSelect}
                      display="none"
                    />
                  </VStack>

                  {/* Notes */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">备注</Text>
                    <Textarea
                      {...register("notes", { 
                        maxLength: { value: 500, message: "备注不能超过500个字符" }
                      })}
                      placeholder="请填写相关说明或补充信息（可选）"
                      disabled={isLoading}
                      borderColor={errors.notes ? "red.500" : "border"}
                      rows={3}
                    />
                    {errors.notes && (
                      <Text fontSize="xs" color="red.500">{errors.notes.message}</Text>
                    )}
                  </VStack>

                  {/* Upload Notice */}
                  <Alert.Root status="info" size="sm">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Description>
                        上传的材料将由管理员审核，审核结果将通过邮件或站内消息通知您
                      </Alert.Description>
                    </Alert.Content>
                  </Alert.Root>
                </VStack>
              </form>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap="3" justify="end" w="full">
                <Dialog.ActionTrigger asChild>
                  <Button 
                    variant="outline" 
                    disabled={isLoading} 
                    onClick={handleClose}
                  >
                    取消
                  </Button>
                </Dialog.ActionTrigger>
                <Button
                  type="submit"
                  colorPalette="blue"
                  loading={isLoading}
                  disabled={!selectedFile}
                  onClick={handleSubmit(handleFormSubmit)}
                >
                  上传材料
                </Button>
              </HStack>
            </Dialog.Footer>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" disabled={isLoading} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default CertificationUpload;