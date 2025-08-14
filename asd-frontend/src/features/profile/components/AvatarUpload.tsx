import { 
  chakra, Button, VStack, HStack, Text, Input,
  Alert, Progress, Icon
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useRef, useState } from "react";
import { FiUpload, FiX } from "react-icons/fi";
import { useUploadAvatar } from "../api";

interface AvatarUploadProps extends HTMLChakraProps<"div"> {
  currentAvatar?: string;
  onAvatarChange?: (newAvatarUrl: string) => void;
}

const AvatarUpload: FC<AvatarUploadProps> = (props) => {
  const { currentAvatar, onAvatarChange, ...rest } = props;

  const uploadMutation = useUploadAvatar();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      uploadMutation.reset();
      uploadMutation.mutate = () => Promise.reject(new Error("请选择图片文件"));
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      uploadMutation.reset();
      uploadMutation.mutate = () => Promise.reject(new Error("图片大小不能超过5MB"));
      return;
    }

    setSelectedFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      const newAvatarUrl = await uploadMutation.mutateAsync(selectedFile);
      onAvatarChange?.(newAvatarUrl);
      setPreview(null);
      setSelectedFile(null);
    } catch (error) {
      console.error("Avatar upload failed:", error);
    }
  };

  const handleCancel = () => {
    setPreview(null);
    setSelectedFile(null);
    uploadMutation.reset();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSelectClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <chakra.div {...rest}>
      <VStack gap="4" align="start" w="full">
      {/* Current Avatar Display */}
      <VStack align="start" gap="2">
        <Text fontSize="sm" fontWeight="medium">头像</Text>
        <HStack gap="4">
          <chakra.img
            src={preview || currentAvatar || "/default-avatar.png"}
            alt="当前头像"
            boxSize="16"
            borderRadius="full"
            objectFit="cover"
            border="2px solid"
            borderColor="border.muted"
          />
          {!preview && (
            <VStack align="start" gap="2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleSelectClick}
                disabled={uploadMutation.isPending}
              >
                <Icon asChild><FiUpload /></Icon>
                选择头像
              </Button>
              <Text fontSize="xs" color="fg.muted">
                支持 JPG, PNG, GIF 格式，最大 5MB
              </Text>
            </VStack>
          )}
        </HStack>
      </VStack>

      {/* Hidden File Input */}
      <Input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        display="none"
      />

      {/* Preview and Upload Controls */}
      {preview && (
        <VStack gap="3" align="start" w="full">
          <Text fontSize="sm" color="fg.muted">
            预览新头像：
          </Text>
          
          <HStack gap="3">
            <Button
              size="sm"
              colorPalette="blue"
              onClick={handleUpload}
              loading={uploadMutation.isPending}
              disabled={!selectedFile}
            >
              上传头像
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleCancel}
              disabled={uploadMutation.isPending}
            >
              <Icon asChild><FiX /></Icon>
              取消
            </Button>
          </HStack>
        </VStack>
      )}

      {/* Upload Progress */}
      {uploadMutation.isPending && (
        <VStack gap="2" align="start" w="full">
          <Text fontSize="sm" color="fg.muted">上传中...</Text>
          <Progress.Root value={50} w="full" size="sm">
            <Progress.Track>
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
        </VStack>
      )}

      {/* Error Display */}
      {uploadMutation.error && (
        <Alert.Root status="error" size="sm">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>头像上传失败</Alert.Title>
            <Alert.Description>
              {uploadMutation.error.message}
            </Alert.Description>
          </Alert.Content>
        </Alert.Root>
      )}

      {/* Success Display */}
      {uploadMutation.isSuccess && (
        <Alert.Root status="success" size="sm">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>头像上传成功</Alert.Title>
            <Alert.Description>
              您的头像已更新
            </Alert.Description>
          </Alert.Content>
        </Alert.Root>
      )}
      </VStack>
    </chakra.div>
  );
};

export default AvatarUpload;