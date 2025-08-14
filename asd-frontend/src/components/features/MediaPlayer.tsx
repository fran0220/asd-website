import { 
  chakra, 
  Button, 
  VStack, 
  HStack, 
  Text,
  Slider,
  AspectRatio,
  Card
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useRef, useState, useEffect, useCallback } from "react";
import { 
  FaPlay, 
  FaPause, 
  FaVolumeUp, 
  FaVolumeMute,
  FaExpand,
  FaCompress,
  FaStepBackward,
  FaStepForward,
  FaBookmark
} from "react-icons/fa";

interface KeyMoment {
  timestamp: number;
  description: string;
  significance: 'high' | 'medium' | 'low';
  category?: string;
}

interface MediaPlayerProps extends HTMLChakraProps<"div"> {
  src: string;
  mediaType: 'video' | 'audio';
  keyMoments?: KeyMoment[];
  onTimeUpdate?: (currentTime: number) => void;
  onKeyMomentClick?: (moment: KeyMoment) => void;
  autoHighlightMoments?: boolean;
  title?: string;
}

const MediaPlayer: FC<MediaPlayerProps> = (props) => {
  const {
    src,
    mediaType,
    keyMoments = [],
    onTimeUpdate,
    onKeyMomentClick,
    autoHighlightMoments = true,
    title,
    ...rest
  } = props;

  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [buffered, setBuffered] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [currentMoment, setCurrentMoment] = useState<KeyMoment | null>(null);

  const formatTime = useCallback((time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  const handlePlayPause = () => {
    if (!mediaRef.current) return;

    if (isPlaying) {
      mediaRef.current.pause();
    } else {
      mediaRef.current.play();
    }
  };

  const handleTimeChange = (value: number[]) => {
    if (!mediaRef.current) return;
    const newTime = value[0];
    mediaRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (value: number[]) => {
    if (!mediaRef.current) return;
    const newVolume = value[0];
    mediaRef.current.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const handleMuteToggle = () => {
    if (!mediaRef.current) return;
    
    if (isMuted) {
      mediaRef.current.volume = volume > 0 ? volume : 0.5;
      setIsMuted(false);
    } else {
      mediaRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const handleFullscreenToggle = () => {
    if (!mediaRef.current || mediaType !== 'video') return;

    try {
      if (isFullscreen) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      } else {
        if (mediaRef.current.requestFullscreen) {
          mediaRef.current.requestFullscreen();
        }
      }
    } catch (error) {
      console.error('Fullscreen toggle failed:', error);
    }
  };

  const jumpToTime = (time: number) => {
    if (!mediaRef.current) return;
    mediaRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleKeyMomentClick = (moment: KeyMoment) => {
    jumpToTime(moment.timestamp);
    if (onKeyMomentClick) {
      onKeyMomentClick(moment);
    }
  };

  const skipBackward = () => {
    jumpToTime(Math.max(0, currentTime - 10));
  };

  const skipForward = () => {
    jumpToTime(Math.min(duration, currentTime + 10));
  };

  // Update current moment based on time
  useEffect(() => {
    if (!autoHighlightMoments || keyMoments.length === 0) return;

    const moment = keyMoments.find(m => 
      Math.abs(m.timestamp - currentTime) < 2 // Within 2 seconds
    );
    setCurrentMoment(moment || null);
  }, [currentTime, keyMoments, autoHighlightMoments]);

  // Media event handlers
  useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;

    const handleLoadedData = () => {
      setDuration(media.duration);
      setIsLoading(false);
    };

    const handleTimeUpdate = () => {
      const time = media.currentTime;
      setCurrentTime(time);
      if (onTimeUpdate) {
        onTimeUpdate(time);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    const handleProgress = () => {
      if (media.buffered.length > 0) {
        const bufferedEnd = media.buffered.end(media.buffered.length - 1);
        const bufferedPercent = (bufferedEnd / media.duration) * 100;
        setBuffered(bufferedPercent);
      }
    };

    const handleVolumeChange = () => {
      setVolume(media.volume);
      setIsMuted(media.muted);
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    media.addEventListener('loadeddata', handleLoadedData);
    media.addEventListener('timeupdate', handleTimeUpdate);
    media.addEventListener('play', handlePlay);
    media.addEventListener('pause', handlePause);
    media.addEventListener('ended', handleEnded);
    media.addEventListener('progress', handleProgress);
    media.addEventListener('volumechange', handleVolumeChange);
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      media.removeEventListener('loadeddata', handleLoadedData);
      media.removeEventListener('timeupdate', handleTimeUpdate);
      media.removeEventListener('play', handlePlay);
      media.removeEventListener('pause', handlePause);
      media.removeEventListener('ended', handleEnded);
      media.removeEventListener('progress', handleProgress);
      media.removeEventListener('volumechange', handleVolumeChange);
      
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [onTimeUpdate]);

  const getMomentColor = (significance: KeyMoment['significance']) => {
    switch (significance) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'blue';
      default: return 'gray';
    }
  };

  return (
    <Card.Root w="full" {...rest}>
      {title && (
        <Card.Header>
          <Card.Title>{title}</Card.Title>
          {currentMoment && (
            <Card.Description color={`${getMomentColor(currentMoment.significance)}.600`}>
              <FaBookmark style={{ display: 'inline', marginRight: '8px' }} />
              {currentMoment.description}
            </Card.Description>
          )}
        </Card.Header>
      )}

      <Card.Body>
        <VStack spacing="4" align="stretch">
          {/* Media Element */}
          {mediaType === 'video' ? (
            <AspectRatio ratio={16 / 9} bg="black" borderRadius="md" overflow="hidden">
              <chakra.video
                ref={mediaRef as React.RefObject<HTMLVideoElement>}
                src={src}
                controls={false}
                preload="metadata"
                w="full"
                h="full"
                objectFit="contain"
              />
            </AspectRatio>
          ) : (
            <chakra.div bg="gray.100" borderRadius="md" p="8" textAlign="center">
              <chakra.audio
                ref={mediaRef as React.RefObject<HTMLAudioElement>}
                src={src}
                controls={false}
                preload="metadata"
                style={{ display: 'none' }}
              />
              <VStack spacing="4">
                <chakra.div 
                  w="20" 
                  h="20" 
                  bg="blue.500" 
                  borderRadius="full" 
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  color="white"
                >
                  <FaVolumeUp size="32" />
                </chakra.div>
                <Text fontSize="lg" fontWeight="medium">音频播放</Text>
              </VStack>
            </chakra.div>
          )}

          {/* Progress Bar with Key Moments */}
          <chakra.div position="relative">
            <Slider
              value={[currentTime]}
              max={duration}
              min={0}
              step={0.1}
              onValueChange={handleTimeChange}
              colorScheme="blue"
            >
              <Slider.Track bg="gray.200">
                <Slider.FilledTrack />
              </Slider.Track>
              <Slider.Thumb />
            </Slider>
            
            {/* Key Moments Markers */}
            {keyMoments.map((moment, index) => (
              <chakra.div
                key={index}
                position="absolute"
                top="50%"
                left={`${(moment.timestamp / duration) * 100}%`}
                transform="translate(-50%, -50%)"
                w="3"
                h="3"
                bg={`${getMomentColor(moment.significance)}.500`}
                borderRadius="full"
                cursor="pointer"
                zIndex={2}
                title={moment.description}
                onClick={() => handleKeyMomentClick(moment)}
                _hover={{
                  transform: "translate(-50%, -50%) scale(1.2)",
                  bg: `${getMomentColor(moment.significance)}.600`
                }}
              />
            ))}
          </chakra.div>

          {/* Time Display */}
          <HStack justify="space-between">
            <Text fontSize="sm" color="gray.600">
              {formatTime(currentTime)}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {formatTime(duration)}
            </Text>
          </HStack>

          {/* Controls */}
          <HStack spacing="4" justify="center">
            <Button
              variant="ghost"
              size="sm"
              onClick={skipBackward}
              disabled={isLoading}
            >
              <FaStepBackward />
            </Button>

            <Button
              colorScheme="blue"
              onClick={handlePlayPause}
              disabled={isLoading}
              size="lg"
            >
              {isPlaying ? <FaPause /> : <FaPlay />}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={skipForward}
              disabled={isLoading}
            >
              <FaStepForward />
            </Button>

            <HStack spacing="2" flex="1" maxW="150px">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMuteToggle}
              >
                {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
              </Button>
              <Slider
                value={[isMuted ? 0 : volume]}
                max={1}
                min={0}
                step={0.01}
                onValueChange={handleVolumeChange}
                flex="1"
              >
                <Slider.Track>
                  <Slider.FilledTrack />
                </Slider.Track>
                <Slider.Thumb />
              </Slider>
            </HStack>

            {mediaType === 'video' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleFullscreenToggle}
              >
                {isFullscreen ? <FaCompress /> : <FaExpand />}
              </Button>
            )}
          </HStack>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};

export { MediaPlayer };
export type { KeyMoment };