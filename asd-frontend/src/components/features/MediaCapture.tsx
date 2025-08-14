import { chakra, Button, VStack, HStack, Text, Alert } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useRef, useState, useCallback, useEffect } from "react";
import { 
  FaCamera, 
  FaVideo, 
  FaStop, 
  FaPlay, 
  FaPause, 
  FaTimes,
  FaMicrophone
} from "react-icons/fa";
import { PermissionGuard } from "@/components/features/PermissionGuard";
import { DeviceCapabilityService } from "@/services/deviceCapabilityService";

interface MediaCaptureProps extends HTMLChakraProps<"div"> {
  onMediaCaptured: (file: File) => void;
  captureMode?: "photo" | "video" | "audio";
}

type PermissionState = "prompt" | "granted" | "denied" | "checking";

const MediaCapture: FC<MediaCaptureProps> = (props) => {
  const {
    onMediaCaptured,
    captureMode = "video",
    ...rest
  } = props;

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [permissionState, setPermissionState] = useState<PermissionState>("prompt");
  const [error, setError] = useState<string>("");
  const [recordingTime, setRecordingTime] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording, isPaused]);

  const initializeStream = useCallback(async () => {
    setError("");

    try {
      const constraints = await DeviceCapabilityService.getOptimalConstraints(captureMode);
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      
      setStream(mediaStream);
      setPermissionState("granted");

      if (videoRef.current && (captureMode === "photo" || captureMode === "video")) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Failed to initialize stream:", err);
      setPermissionState("denied");
      
      if (err instanceof DOMException) {
        switch (err.name) {
          case "NotAllowedError":
            setError("用户拒绝了摄像头/麦克风权限。请在浏览器设置中允许访问后重试。");
            break;
          case "NotFoundError":
            setError("未找到摄像头或麦克风设备。请检查设备连接。");
            break;
          case "NotReadableError":
            setError("设备正在被其他应用程序使用。请关闭其他应用后重试。");
            break;
          default:
            setError(`获取媒体权限失败: ${err.message}`);
        }
      } else {
        setError("获取媒体权限时发生未知错误");
      }
    }
  }, [captureMode]);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setPermissionState("prompt");
  }, [stream]);

  const takePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
        onMediaCaptured(file);
      }
    }, "image/jpeg", 0.9);
  }, [onMediaCaptured]);

  const startRecording = useCallback(() => {
    if (!stream) return;

    setError("");
    setRecordedChunks([]);
    setRecordingTime(0);

    try {
      const mimeType = captureMode === "audio" 
        ? "audio/webm"
        : "video/webm";

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          setRecordedChunks(prev => [...prev, event.data]);
        }
      };

      mediaRecorder.onstop = () => {
        // Use a timeout to ensure all chunks are collected
        setTimeout(() => {
          setRecordedChunks(chunks => {
            const blob = new Blob(chunks, { type: mimeType });
            const fileExtension = captureMode === "audio" ? ".webm" : ".webm";
            const file = new File([blob], `recording-${Date.now()}${fileExtension}`, { type: mimeType });
            onMediaCaptured(file);
            return []; // Clear chunks
          });
        }, 100);
      };

      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
      setIsPaused(false);
    } catch (err) {
      console.error("Failed to start recording:", err);
      setError("开始录制失败。请检查浏览器兼容性。");
    }
  }, [stream, captureMode, recordedChunks, onMediaCaptured]);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  }, []);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      setRecordingTime(0);
    }
  }, []);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Determine required permissions based on capture mode
  const requiredPermissions = {
    camera: captureMode === "photo" || captureMode === "video",
    microphone: captureMode === "video" || captureMode === "audio"
  };

  return (
    <chakra.div {...rest}>
      <PermissionGuard
        requiredPermissions={requiredPermissions}
        onPermissionsGranted={initializeStream}
        showCapabilities={true}
      >

        <VStack spacing="4" w="full">
          {(captureMode === "photo" || captureMode === "video") && (
            <chakra.div 
              position="relative" 
              w="full" 
              maxW="400px" 
              bg="black" 
              borderRadius="lg"
              overflow="hidden"
            >
              <chakra.video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                w="full"
                h="auto"
                objectFit="cover"
              />
              
              {isRecording && (
                <chakra.div 
                  position="absolute"
                  top="4"
                  left="4"
                  bg="red.500"
                  color="white"
                  px="3"
                  py="1"
                  borderRadius="full"
                  fontSize="sm"
                  fontWeight="bold"
                  display="flex"
                  alignItems="center"
                  gap="2"
                >
                  <chakra.div 
                    w="2" 
                    h="2" 
                    bg="white" 
                    borderRadius="full"
                    animation={isPaused ? "none" : "pulse 1s infinite"}
                  />
                  {isPaused ? "暂停" : "录制中"} {formatTime(recordingTime)}
                </chakra.div>
              )}
            </chakra.div>
          )}

          <canvas ref={canvasRef} style={{ display: "none" }} />

          <HStack spacing="4">
            {captureMode === "photo" && !isRecording && (
              <Button
                leftIcon={<FaCamera />}
                colorScheme="blue"
                onClick={takePhoto}
                disabled={!stream}
              >
                拍照
              </Button>
            )}

            {(captureMode === "video" || captureMode === "audio") && !isRecording && (
              <Button
                leftIcon={captureMode === "video" ? <FaVideo /> : <FaMicrophone />}
                colorScheme="red"
                onClick={startRecording}
                disabled={!stream}
              >
                开始录制
              </Button>
            )}

            {isRecording && (
              <>
                {!isPaused ? (
                  <Button
                    leftIcon={<FaPause />}
                    colorScheme="orange"
                    onClick={pauseRecording}
                  >
                    暂停
                  </Button>
                ) : (
                  <Button
                    leftIcon={<FaPlay />}
                    colorScheme="green"
                    onClick={resumeRecording}
                  >
                    继续
                  </Button>
                )}
                
                <Button
                  leftIcon={<FaStop />}
                  colorScheme="red"
                  onClick={stopRecording}
                >
                  停止
                </Button>
              </>
            )}

            {stream && (
              <Button
                leftIcon={<FaTimes />}
                variant="ghost"
                onClick={stopStream}
              >
                关闭
              </Button>
            )}
          </HStack>

          {error && (
            <Text color="red.500" fontSize="sm" textAlign="center">
              {error}
            </Text>
          )}
        </VStack>
      </PermissionGuard>
    </chakra.div>
  );
};

export { MediaCapture };