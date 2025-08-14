/**
 * Device capability detection and management service
 */

interface MediaDeviceInfo {
  deviceId: string;
  label: string;
  kind: 'videoinput' | 'audioinput' | 'audiooutput';
}

interface DeviceCapabilities {
  hasCamera: boolean;
  hasMicrophone: boolean;
  hasAudioOutput: boolean;
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
  isDesktop: boolean;
  isMobile: boolean;
  isTablet: boolean;
  supportedVideoFormats: string[];
  supportedAudioFormats: string[];
}

interface PermissionStatus {
  camera: 'granted' | 'denied' | 'prompt' | 'unknown';
  microphone: 'granted' | 'denied' | 'prompt' | 'unknown';
}

class DeviceCapabilityService {
  private static cachedCapabilities: DeviceCapabilities | null = null;
  private static cachedPermissions: PermissionStatus | null = null;

  /**
   * Detect device capabilities
   */
  static async detectCapabilities(): Promise<DeviceCapabilities> {
    if (this.cachedCapabilities) {
      return this.cachedCapabilities;
    }

    const capabilities: DeviceCapabilities = {
      hasCamera: false,
      hasMicrophone: false,
      hasAudioOutput: false,
      cameras: [],
      microphones: [],
      speakers: [],
      isDesktop: this.isDesktop(),
      isMobile: this.isMobile(),
      isTablet: this.isTablet(),
      supportedVideoFormats: this.getSupportedVideoFormats(),
      supportedAudioFormats: this.getSupportedAudioFormats(),
    };

    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices?.getUserMedia) {
        console.warn('getUserMedia not supported');
        return capabilities;
      }

      // Get available media devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      
      devices.forEach(device => {
        switch (device.kind) {
          case 'videoinput':
            capabilities.hasCamera = true;
            capabilities.cameras.push({
              deviceId: device.deviceId,
              label: device.label || `Camera ${capabilities.cameras.length + 1}`,
              kind: device.kind,
            });
            break;
          case 'audioinput':
            capabilities.hasMicrophone = true;
            capabilities.microphones.push({
              deviceId: device.deviceId,
              label: device.label || `Microphone ${capabilities.microphones.length + 1}`,
              kind: device.kind,
            });
            break;
          case 'audiooutput':
            capabilities.hasAudioOutput = true;
            capabilities.speakers.push({
              deviceId: device.deviceId,
              label: device.label || `Speaker ${capabilities.speakers.length + 1}`,
              kind: device.kind,
            });
            break;
        }
      });

      this.cachedCapabilities = capabilities;
      return capabilities;
    } catch (error) {
      console.error('Failed to detect device capabilities:', error);
      return capabilities;
    }
  }

  /**
   * Check current permission status
   */
  static async checkPermissions(): Promise<PermissionStatus> {
    if (this.cachedPermissions) {
      return this.cachedPermissions;
    }

    const permissions: PermissionStatus = {
      camera: 'unknown',
      microphone: 'unknown',
    };

    try {
      // Check if permissions API is available
      if (!navigator.permissions?.query) {
        console.warn('Permissions API not supported');
        return permissions;
      }

      // Check camera permission
      try {
        const cameraPermission = await navigator.permissions.query({ name: 'camera' as PermissionName });
        permissions.camera = cameraPermission.state as PermissionStatus['camera'];
      } catch (error) {
        console.warn('Failed to check camera permission:', error);
      }

      // Check microphone permission
      try {
        const micPermission = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        permissions.microphone = micPermission.state as PermissionStatus['microphone'];
      } catch (error) {
        console.warn('Failed to check microphone permission:', error);
      }

      this.cachedPermissions = permissions;
      return permissions;
    } catch (error) {
      console.error('Failed to check permissions:', error);
      return permissions;
    }
  }

  /**
   * Request media permissions
   */
  static async requestPermissions(options: {
    video?: boolean;
    audio?: boolean;
  }): Promise<{
    success: boolean;
    error?: string;
    stream?: MediaStream;
  }> {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        return {
          success: false,
          error: 'getUserMedia not supported on this device',
        };
      }

      const constraints: MediaStreamConstraints = {};
      
      if (options.video) {
        constraints.video = {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        };
      }

      if (options.audio) {
        constraints.audio = {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        };
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      // Update cached permissions
      this.cachedPermissions = null; // Clear cache to force refresh
      
      return {
        success: true,
        stream,
      };
    } catch (error) {
      console.error('Permission request failed:', error);
      
      let errorMessage = 'Permission denied';
      if (error instanceof Error) {
        switch (error.name) {
          case 'NotFoundError':
            errorMessage = 'No camera or microphone found';
            break;
          case 'NotAllowedError':
            errorMessage = 'Permission denied by user';
            break;
          case 'NotReadableError':
            errorMessage = 'Device is already in use';
            break;
          case 'OverconstrainedError':
            errorMessage = 'Constraints cannot be satisfied';
            break;
          case 'SecurityError':
            errorMessage = 'Security error - HTTPS required';
            break;
          default:
            errorMessage = error.message || 'Unknown error';
        }
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Get optimal media constraints for device
   */
  static async getOptimalConstraints(type: 'photo' | 'video' | 'audio'): Promise<MediaStreamConstraints> {
    const capabilities = await this.detectCapabilities();
    
    const constraints: MediaStreamConstraints = {};

    switch (type) {
      case 'photo':
        if (capabilities.hasCamera) {
          constraints.video = {
            width: { ideal: capabilities.isMobile ? 1920 : 1280 },
            height: { ideal: capabilities.isMobile ? 1080 : 720 },
            facingMode: capabilities.isMobile ? 'environment' : 'user',
          };
        }
        break;

      case 'video':
        if (capabilities.hasCamera) {
          constraints.video = {
            width: { ideal: capabilities.isMobile ? 1280 : 1920 },
            height: { ideal: capabilities.isMobile ? 720 : 1080 },
            frameRate: { ideal: 30 },
            facingMode: 'user',
          };
        }
        if (capabilities.hasMicrophone) {
          constraints.audio = {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          };
        }
        break;

      case 'audio':
        if (capabilities.hasMicrophone) {
          constraints.audio = {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            sampleRate: { ideal: 44100 },
            channelCount: { ideal: 2 },
          };
        }
        break;
    }

    return constraints;
  }

  /**
   * Check if device is desktop
   */
  private static isDesktop(): boolean {
    return !this.isMobile() && !this.isTablet();
  }

  /**
   * Check if device is mobile
   */
  private static isMobile(): boolean {
    return /Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  /**
   * Check if device is tablet
   */
  private static isTablet(): boolean {
    return /iPad|Android(?!.*Mobile)/i.test(navigator.userAgent);
  }

  /**
   * Get supported video formats
   */
  private static getSupportedVideoFormats(): string[] {
    const video = document.createElement('video');
    const formats: string[] = [];

    const codecs = [
      'video/webm; codecs="vp8"',
      'video/webm; codecs="vp9"',
      'video/mp4; codecs="avc1.42E01E"',
      'video/mp4; codecs="avc1.64001E"',
      'video/ogg; codecs="theora"',
    ];

    codecs.forEach(codec => {
      if (video.canPlayType(codec) === 'probably') {
        formats.push(codec);
      }
    });

    return formats;
  }

  /**
   * Get supported audio formats
   */
  private static getSupportedAudioFormats(): string[] {
    const audio = document.createElement('audio');
    const formats: string[] = [];

    const codecs = [
      'audio/webm; codecs="opus"',
      'audio/webm; codecs="vorbis"',
      'audio/mp4; codecs="mp4a.40.2"',
      'audio/mpeg',
      'audio/ogg; codecs="vorbis"',
      'audio/wav',
    ];

    codecs.forEach(codec => {
      if (audio.canPlayType(codec) === 'probably') {
        formats.push(codec);
      }
    });

    return formats;
  }

  /**
   * Clear cached data
   */
  static clearCache(): void {
    this.cachedCapabilities = null;
    this.cachedPermissions = null;
  }

  /**
   * Get recommended settings for device
   */
  static async getRecommendedSettings(): Promise<{
    maxFileSize: number;
    recommendedFormats: string[];
    maxDuration: number;
    quality: 'low' | 'medium' | 'high';
  }> {
    const capabilities = await this.detectCapabilities();
    
    // Mobile devices get more conservative settings
    if (capabilities.isMobile) {
      return {
        maxFileSize: 50 * 1024 * 1024, // 50MB
        recommendedFormats: ['webm', 'mp4'],
        maxDuration: 300, // 5 minutes
        quality: 'medium',
      };
    }

    // Desktop gets higher limits
    return {
      maxFileSize: 200 * 1024 * 1024, // 200MB
      recommendedFormats: ['webm', 'mp4', 'mov'],
      maxDuration: 600, // 10 minutes
      quality: 'high',
    };
  }
}

export { DeviceCapabilityService };
export type { DeviceCapabilities, PermissionStatus, MediaDeviceInfo };