import { chakra, Button, Text, VStack, Progress } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useRef, useState, useCallback } from "react";
import { FaUpload, FaFile, FaTimes, FaCheck, FaRedo } from "react-icons/fa";
import { FileManagementService } from "@/services/fileManagementService";
import type { FileUploadResponse } from "@/services/fileManagementService";

interface FileUploadZoneProps extends HTMLChakraProps<"div"> {
  onFileSelect: (file: File) => void;
  onFileUploaded?: (uploadResponse: FileUploadResponse) => void;
  acceptedTypes?: string;
  maxSize?: number; // in bytes
  autoUpload?: boolean;
}

const FileUploadZone: FC<FileUploadZoneProps> = (props) => {
  const {
    onFileSelect,
    onFileUploaded,
    acceptedTypes = "image/*,video/*,audio/*",
    maxSize = 100 * 1024 * 1024, // 100MB default
    autoUpload = false,
    ...rest
  } = props;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResponse, setUploadResponse] = useState<FileUploadResponse | null>(null);

  const validateFile = useCallback((file: File): boolean => {
    setError("");
    
    try {
      FileManagementService.validateFileBeforeUpload(file, maxSize);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "文件验证失败";
      setError(errorMessage);
      return false;
    }
  }, [maxSize]);

  const uploadFile = useCallback(async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    setError("");
    setUploadResponse(null);

    try {
      const category = FileManagementService.getFileCategory(file);
      const response = await FileManagementService.uploadFileWithRetry(
        {
          file,
          category,
          description: `Multimodal analysis media file: ${file.name}`
        },
        (progress) => setUploadProgress(progress),
        3 // max retries
      );

      setUploadResponse(response);
      if (onFileUploaded) {
        onFileUploaded(response);
      }
    } catch (error) {
      console.error('File upload failed:', error);
      const errorMessage = error instanceof Error ? error.message : "文件上传失败";
      setError(errorMessage);
    } finally {
      setIsUploading(false);
    }
  }, [onFileUploaded]);

  const handleFileSelect = useCallback((file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
      setUploadResponse(null);
      onFileSelect(file);
      
      if (autoUpload) {
        uploadFile(file);
      }
    }
  }, [validateFile, onFileSelect, autoUpload, uploadFile]);

  const handleManualUpload = useCallback(() => {
    if (selectedFile) {
      uploadFile(selectedFile);
    }
  }, [selectedFile, uploadFile]);

  const handleRetry = useCallback(() => {
    if (selectedFile) {
      uploadFile(selectedFile);
    }
  }, [selectedFile, uploadFile]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleClear = () => {
    setSelectedFile(null);
    setError("");
    setUploadProgress(0);
    setIsUploading(false);
    setUploadResponse(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <chakra.div {...rest}>
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes}
        onChange={handleFileInputChange}
        style={{ display: "none" }}
      />
      
      <chakra.div
        border="2px dashed"
        borderColor={isDragOver ? "blue.400" : "gray.300"}
        borderRadius="lg"
        p="8"
        textAlign="center"
        cursor="pointer"
        bg={isDragOver ? "blue.50" : "gray.50"}
        transition="all 0.2s"
        _hover={{
          borderColor: "blue.400",
          bg: "blue.50"
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        {!selectedFile && (
          <VStack spacing="4">
            <chakra.div 
              w="16" 
              h="16" 
              bg="blue.100" 
              borderRadius="full" 
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="blue.600"
            >
              <FaUpload size="32" />
            </chakra.div>
            
            <VStack spacing="2">
              <Text fontSize="lg" fontWeight="semibold">
                点击或拖拽文件到此处上传
              </Text>
              <Text color="gray.600" fontSize="sm">
                支持图片、视频和音频文件，最大 {Math.round(maxSize / (1024 * 1024))}MB
              </Text>
            </VStack>
            
            <Button leftIcon={<FaUpload />} colorScheme="blue" size="sm">
              选择文件
            </Button>
          </VStack>
        )}

        {selectedFile && !isUploading && !uploadResponse && !error && (
          <VStack spacing="4">
            <chakra.div 
              w="16" 
              h="16" 
              bg="blue.100" 
              borderRadius="full" 
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="blue.600"
            >
              <FaFile size="32" />
            </chakra.div>
            
            <VStack spacing="2">
              <Text fontSize="lg" fontWeight="semibold">
                {selectedFile.name}
              </Text>
              <Text color="gray.600" fontSize="sm">
                {formatFileSize(selectedFile.size)}
              </Text>
            </VStack>
            
            <chakra.div display="flex" gap="2">
              {!autoUpload && (
                <Button 
                  leftIcon={<FaUpload />} 
                  colorScheme="blue" 
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleManualUpload();
                  }}
                >
                  上传文件
                </Button>
              )}
              <Button
                leftIcon={<FaTimes />}
                colorScheme="red"
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
              >
                清除
              </Button>
            </chakra.div>
          </VStack>
        )}

        {uploadResponse && (
          <VStack spacing="4">
            <chakra.div 
              w="16" 
              h="16" 
              bg="green.100" 
              borderRadius="full" 
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="green.600"
            >
              <FaCheck size="32" />
            </chakra.div>
            
            <VStack spacing="2">
              <Text fontSize="lg" fontWeight="semibold" color="green.600">
                上传成功！
              </Text>
              <Text color="gray.600" fontSize="sm">
                {uploadResponse.data.fileName} ({formatFileSize(uploadResponse.data.fileSize)})
              </Text>
            </VStack>
            
            <Button
              leftIcon={<FaTimes />}
              colorScheme="gray"
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
            >
              重新选择
            </Button>
          </VStack>
        )}

        {error && selectedFile && !isUploading && (
          <VStack spacing="4">
            <chakra.div 
              w="16" 
              h="16" 
              bg="red.100" 
              borderRadius="full" 
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="red.600"
            >
              <FaTimes size="32" />
            </chakra.div>
            
            <VStack spacing="2">
              <Text fontSize="lg" fontWeight="semibold" color="red.600">
                上传失败
              </Text>
              <Text color="gray.600" fontSize="sm">
                {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </Text>
            </VStack>
            
            <chakra.div display="flex" gap="2">
              <Button
                leftIcon={<FaRedo />}
                colorScheme="red"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRetry();
                }}
              >
                重试上传
              </Button>
              <Button
                leftIcon={<FaTimes />}
                colorScheme="gray"
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
              >
                清除
              </Button>
            </chakra.div>
          </VStack>
        )}

        {isUploading && (
          <VStack spacing="4">
            <chakra.div 
              w="16" 
              h="16" 
              bg="blue.100" 
              borderRadius="full" 
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="blue.600"
            >
              <FaUpload size="32" />
            </chakra.div>
            
            <VStack spacing="2">
              <Text fontSize="lg" fontWeight="semibold">
                上传中...
              </Text>
              {selectedFile && (
                <Text color="gray.600" fontSize="sm">
                  {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </Text>
              )}
            </VStack>
            
            <chakra.div w="full" maxW="300px">
              <Progress value={uploadProgress} size="sm" colorScheme="blue" />
              <Text fontSize="xs" color="gray.500" textAlign="center" mt="1">
                {uploadProgress}% 完成
              </Text>
            </chakra.div>
          </VStack>
        )}
      </chakra.div>

      {error && (
        <Text color="red.500" fontSize="sm" mt="2" textAlign="center">
          {error}
        </Text>
      )}
    </chakra.div>
  );
};

export { FileUploadZone };