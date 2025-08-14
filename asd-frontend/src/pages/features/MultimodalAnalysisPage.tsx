import { chakra, Button, VStack, HStack, Card, Text } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { FaCamera, FaArrowLeft, FaVideo, FaMicrophone, FaCheck } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { FileUploadZone } from "@/components/features/FileUploadZone";
import { MediaCapture } from "@/components/features/MediaCapture";
import { ContextInfoForm } from "@/components/features/ContextInfoForm";
import type { FileUploadResponse } from "@/services/fileManagementService";
import type { ContextInfo } from "@/components/features/ContextInfoForm";
import { MultimodalAnalysisService } from "@/services/multimodalAnalysisService";
import type { MultimodalAnalysisResponse } from "@/services/multimodalAnalysisService";

type MultimodalAnalysisPageProps = HTMLChakraProps<"div">;

const MultimodalAnalysisPage: FC<MultimodalAnalysisPageProps> = (props) => {
  const { ...rest } = props;
  const navigate = useNavigate();
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>("");
  const [uploadedFileSize, setUploadedFileSize] = useState<number>(0);
  const [showCapture, setShowCapture] = useState(false);
  const [captureMode, setCaptureMode] = useState<"photo" | "video" | "audio">("video");
  const [showContextForm, setShowContextForm] = useState(false);
  const [analysisSubmitted, setAnalysisSubmitted] = useState(false);
  const [submittingAnalysis, setSubmittingAnalysis] = useState(false);
  const [analysisResponse, setAnalysisResponse] = useState<MultimodalAnalysisResponse | null>(null);

  const handleFileSelect = () => {
    setShowCapture(false);
  };

  const handleFileUploaded = (uploadResponse: FileUploadResponse) => {
    setUploadedFileUrl(uploadResponse.data.ossUrl);
    setUploadedFileSize(uploadResponse.data.fileSize);
    setShowContextForm(true);
    console.log("File uploaded successfully:", uploadResponse);
  };

  const handleMediaCaptured = () => {
    setShowCapture(false);
  };

  const handleStartCapture = (mode: "photo" | "video" | "audio") => {
    setCaptureMode(mode);
    setShowCapture(true);
    setShowContextForm(false);
  };

  const handleContextSubmit = async (contextInfo: ContextInfo) => {
    if (!uploadedFileUrl) {
      console.error("No file uploaded");
      return;
    }

    setSubmittingAnalysis(true);
    
    try {
      // For now, use a mock child profile ID - this would come from user context
      const mockChildProfileId = "child_profile_123";
      
      const response = await MultimodalAnalysisService.submitAnalysis({
        childProfileId: mockChildProfileId,
        fileUrl: uploadedFileUrl,
        contextInfo
      });

      setAnalysisResponse(response);
      setAnalysisSubmitted(true);
      setShowContextForm(false);

      console.log("Analysis submitted successfully:", response);
    } catch (error) {
      console.error("Failed to submit analysis:", error);
      // Handle error - show notification to user
    } finally {
      setSubmittingAnalysis(false);
    }
  };

  const handleBack = () => {
    navigate("/features");
  };

  return (
    <chakra.div
      display="flex"
      flexDirection="column"
      minH="100vh"
      p="8"
      maxW="1200px"
      mx="auto"
      {...rest}
    >
      {/* Header */}
      <HStack mb="8" spacing="4">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<FaArrowLeft />}
          onClick={handleBack}
        >
          返回功能页面
        </Button>
      </HStack>

      <VStack spacing="8" align="stretch">
        {/* Title Section */}
        <chakra.div textAlign="center">
          <chakra.h1 fontSize="3xl" fontWeight="bold" mb="4">
            多模态DSM-5测评
          </chakra.h1>
          <Text color="gray.600" fontSize="lg" maxW="600px" mx="auto">
            上传或录制媒体文件，基于DSM-5标准获得AI驱动的专业行为观察和评估分析
          </Text>
        </chakra.div>

        {/* Media Input Section */}
        <Card.Root maxW="800px" mx="auto" w="full">
          <Card.Header>
            <Card.Title fontSize="xl">选择媒体输入方式</Card.Title>
            <Card.Description>
              您可以上传现有的媒体文件，或使用设备摄像头进行实时录制
            </Card.Description>
          </Card.Header>
          
          <Card.Body>
            <VStack spacing="6">
              {/* File Upload Option */}
              <FileUploadZone
                onFileSelect={handleFileSelect}
                onFileUploaded={handleFileUploaded}
                acceptedTypes="image/*,video/*,audio/*"
                maxSize={100 * 1024 * 1024} // 100MB
                autoUpload={true}
                w="full"
              />

              {/* Divider */}
              <chakra.div position="relative" w="full">
                <chakra.div 
                  position="absolute" 
                  top="50%" 
                  left="0" 
                  right="0" 
                  h="1px" 
                  bg="gray.200"
                />
                <Text 
                  position="relative" 
                  bg="white" 
                  px="4" 
                  textAlign="center" 
                  color="gray.500" 
                  fontSize="sm"
                  maxW="fit-content"
                  mx="auto"
                >
                  或
                </Text>
              </chakra.div>

              {/* Camera Capture Option */}
              {!showCapture ? (
                <Card.Root w="full" borderStyle="dashed" borderWidth="2px" borderColor="gray.300">
                  <Card.Body textAlign="center" py="8">
                    <chakra.div 
                      w="16" 
                      h="16" 
                      bg="purple.100" 
                      borderRadius="full" 
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      color="purple.600"
                      mx="auto"
                      mb="4"
                    >
                      <FaCamera size="32" />
                    </chakra.div>
                    
                    <Text fontSize="lg" fontWeight="semibold" mb="2">
                      开始拍摄
                    </Text>
                    <Text color="gray.600" mb="4">
                      使用设备摄像头、麦克风进行录制或拍照
                    </Text>
                    
                    <VStack spacing="3">
                      <HStack spacing="3">
                        <Button 
                          onClick={() => handleStartCapture("photo")}
                          leftIcon={<FaCamera />}
                          colorScheme="blue"
                          size="sm"
                        >
                          拍照
                        </Button>
                        <Button 
                          onClick={() => handleStartCapture("video")}
                          leftIcon={<FaVideo />}
                          colorScheme="purple"
                          size="sm"
                        >
                          录制视频
                        </Button>
                        <Button 
                          onClick={() => handleStartCapture("audio")}
                          leftIcon={<FaMicrophone />}
                          colorScheme="red"
                          size="sm"
                        >
                          录制音频
                        </Button>
                      </HStack>
                    </VStack>
                  </Card.Body>
                </Card.Root>
              ) : (
                <Card.Root w="full">
                  <Card.Header>
                    <Card.Title>
                      {captureMode === "photo" && "拍照"}
                      {captureMode === "video" && "录制视频"}
                      {captureMode === "audio" && "录制音频"}
                    </Card.Title>
                    <Card.Description>
                      {captureMode === "photo" && "点击拍照按钮捕获图像"}
                      {captureMode === "video" && "使用下方控制按钮录制视频"}
                      {captureMode === "audio" && "使用下方控制按钮录制音频"}
                    </Card.Description>
                  </Card.Header>
                  <Card.Body>
                    <MediaCapture
                      captureMode={captureMode}
                      onMediaCaptured={handleMediaCaptured}
                      w="full"
                    />
                  </Card.Body>
                </Card.Root>
              )}
            </VStack>
          </Card.Body>
        </Card.Root>

        {/* Context Form - shown after file upload */}
        {showContextForm && uploadedFileUrl && (
          <ContextInfoForm
            onSubmit={handleContextSubmit}
            isSubmitting={submittingAnalysis}
            maxW="800px"
            mx="auto"
            w="full"
          />
        )}

        {/* Analysis Submitted Success */}
        {analysisSubmitted && analysisResponse && (
          <Card.Root maxW="800px" mx="auto" w="full" bg="green.50" borderColor="green.200">
            <Card.Body textAlign="center" py="8">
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
                  <Text fontSize="xl" fontWeight="bold" color="green.700">
                    分析请求已提交成功！
                  </Text>
                  <Text color="gray.700" fontSize="md">
                    分析ID: {analysisResponse.id}
                  </Text>
                  <Text color="gray.600" fontSize="sm">
                    预计处理时间: {MultimodalAnalysisService.getEstimatedProcessingTime(uploadedFileSize)} 分钟
                  </Text>
                </VStack>

                <VStack spacing="2" w="full" maxW="400px">
                  <Text fontSize="sm" color="gray.600" textAlign="center">
                    您可以安全地离开此页面，分析将在后台继续进行。
                    完成后我们将通过系统通知告知您。
                  </Text>
                  
                  <HStack spacing="3" pt="4">
                    <Button
                      variant="outline"
                      onClick={handleBack}
                      flex="1"
                    >
                      返回功能页面
                    </Button>
                    <Button
                      colorScheme="green"
                      onClick={() => navigate(`/multimodal-analysis/progress?id=${analysisResponse.id}`)}
                      flex="1"
                    >
                      查看进度
                    </Button>
                  </HStack>
                </VStack>
              </VStack>
            </Card.Body>
          </Card.Root>
        )}

        {/* Instructions - only show when not in form or success state */}
        {!showContextForm && !analysisSubmitted && (
          <Card.Root maxW="800px" mx="auto" w="full">
            <Card.Body>
              <Text fontSize="sm" color="gray.600" lineHeight="1.6">
                <strong>提示：</strong>
                为了获得最佳的分析效果，建议上传清晰的视频文件，时长在1-10分钟之间。
                如果使用录制功能，请确保环境光线充足，声音清晰。
                系统支持常见的媒体格式（MP4、MOV、JPG、PNG、MP3、WAV等）。
              </Text>
            </Card.Body>
          </Card.Root>
        )}
      </VStack>
    </chakra.div>
  );
};

export { MultimodalAnalysisPage };