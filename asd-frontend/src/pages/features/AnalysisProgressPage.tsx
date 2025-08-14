import { chakra, Button, VStack, HStack, Text } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useEffect, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnalysisProgressTracker } from "@/components/features/AnalysisProgressTracker";
import type { MultimodalAnalysisResult } from "@/services/multimodalAnalysisService";

type AnalysisProgressPageProps = HTMLChakraProps<"div">;

const AnalysisProgressPage: FC<AnalysisProgressPageProps> = (props) => {
  const { ...rest } = props;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [analysisId, setAnalysisId] = useState<string>("");

  useEffect(() => {
    const idFromUrl = searchParams.get("id");
    if (idFromUrl) {
      setAnalysisId(idFromUrl);
    } else {
      // If no ID provided, redirect to features page
      navigate("/features");
    }
  }, [searchParams, navigate]);

  const handleBack = () => {
    navigate("/features");
  };

  const handleAnalysisComplete = (result: MultimodalAnalysisResult) => {
    console.log("Analysis completed:", result);
    // Navigate to results page with the analysis ID
    navigate(`/multimodal-analysis/results?id=${result.id}`);
  };

  const handleAnalysisFailed = (error: string) => {
    console.error("Analysis failed:", error);
    // Could show toast notification or error state
  };

  if (!analysisId) {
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
        <Text>Loading...</Text>
      </chakra.div>
    );
  }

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
            多模态分析进度
          </chakra.h1>
          <Text color="gray.600" fontSize="lg" maxW="600px" mx="auto">
            实时查看您的DSM-5多模态分析处理进度，分析完成后将自动跳转到结果页面
          </Text>
        </chakra.div>

        {/* Progress Tracker */}
        <AnalysisProgressTracker
          analysisId={analysisId}
          onAnalysisComplete={handleAnalysisComplete}
          onAnalysisFailed={handleAnalysisFailed}
          autoRefresh={true}
          refreshIntervalMs={5000} // 5 seconds for demo, could be longer in production
          maxW="800px"
          mx="auto"
          w="full"
        />

        {/* Information Card */}
        <chakra.div 
          maxW="800px" 
          mx="auto" 
          w="full"
          bg="blue.50" 
          border="1px solid"
          borderColor="blue.200" 
          borderRadius="md" 
          p="6"
        >
          <VStack spacing="4" align="stretch">
            <Text fontSize="md" fontWeight="semibold" color="blue.800">
              📱 温馨提示
            </Text>
            <VStack spacing="2" align="stretch">
              <Text fontSize="sm" color="blue.700">
                • 您可以安全地关闭此页面，分析将在后台继续进行
              </Text>
              <Text fontSize="sm" color="blue.700">
                • 分析完成后，系统会通过通知提醒您
              </Text>
              <Text fontSize="sm" color="blue.700">
                • 复杂的媒体文件可能需要更长的处理时间
              </Text>
              <Text fontSize="sm" color="blue.700">
                • 如遇到问题，可以点击"刷新状态"按钮获取最新进度
              </Text>
            </VStack>
          </VStack>
        </chakra.div>
      </VStack>
    </chakra.div>
  );
};

export { AnalysisProgressPage };