import { useState, useEffect, useCallback } from 'react';
import { DeviceCapabilityService } from '@/services/deviceCapabilityService';
import type { DeviceCapabilities, PermissionStatus } from '@/services/deviceCapabilityService';

interface UseDevicePermissionsOptions {
  autoDetect?: boolean;
  onPermissionChange?: (permissions: PermissionStatus) => void;
  onCapabilityDetected?: (capabilities: DeviceCapabilities) => void;
}

interface UseDevicePermissionsReturn {
  capabilities: DeviceCapabilities | null;
  permissions: PermissionStatus | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  detectCapabilities: () => Promise<DeviceCapabilities>;
  checkPermissions: () => Promise<PermissionStatus>;
  requestPermissions: (options: { video?: boolean; audio?: boolean }) => Promise<{
    success: boolean;
    error?: string;
    stream?: MediaStream;
  }>;
  
  // Convenience methods
  hasRequiredPermissions: (required: { video?: boolean; audio?: boolean }) => boolean;
  canUseCamera: boolean;
  canUseMicrophone: boolean;
  isMobileDevice: boolean;
  getPermissionMessage: (type: 'camera' | 'microphone') => string;
}

/**
 * Hook for managing device capabilities and permissions
 */
export function useDevicePermissions(options: UseDevicePermissionsOptions = {}): UseDevicePermissionsReturn {
  const { autoDetect = true, onPermissionChange, onCapabilityDetected } = options;
  
  const [capabilities, setCapabilities] = useState<DeviceCapabilities | null>(null);
  const [permissions, setPermissions] = useState<PermissionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Detect device capabilities
   */
  const detectCapabilities = useCallback(async (): Promise<DeviceCapabilities> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const caps = await DeviceCapabilityService.detectCapabilities();
      setCapabilities(caps);
      
      if (onCapabilityDetected) {
        onCapabilityDetected(caps);
      }
      
      return caps;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to detect capabilities';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onCapabilityDetected]);

  /**
   * Check current permissions
   */
  const checkPermissions = useCallback(async (): Promise<PermissionStatus> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const perms = await DeviceCapabilityService.checkPermissions();
      setPermissions(perms);
      
      if (onPermissionChange) {
        onPermissionChange(perms);
      }
      
      return perms;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to check permissions';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onPermissionChange]);

  /**
   * Request permissions
   */
  const requestPermissions = useCallback(async (requestOptions: { 
    video?: boolean; 
    audio?: boolean 
  }) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await DeviceCapabilityService.requestPermissions(requestOptions);
      
      if (result.success) {
        // Refresh permissions after successful request
        await checkPermissions();
        
        // Stop the stream since we just needed it for permissions
        if (result.stream) {
          result.stream.getTracks().forEach(track => track.stop());
        }
      } else {
        setError(result.error || 'Permission request failed');
      }
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Permission request failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  }, [checkPermissions]);

  /**
   * Check if required permissions are granted
   */
  const hasRequiredPermissions = useCallback((required: { 
    video?: boolean; 
    audio?: boolean 
  }): boolean => {
    if (!permissions) return false;
    
    if (required.video && permissions.camera !== 'granted') {
      return false;
    }
    
    if (required.audio && permissions.microphone !== 'granted') {
      return false;
    }
    
    return true;
  }, [permissions]);

  /**
   * Get user-friendly permission message
   */
  const getPermissionMessage = useCallback((type: 'camera' | 'microphone'): string => {
    if (!permissions) return '';
    
    const permission = type === 'camera' ? permissions.camera : permissions.microphone;
    
    switch (permission) {
      case 'granted':
        return `${type === 'camera' ? '摄像头' : '麦克风'}权限已授予`;
      case 'denied':
        return `${type === 'camera' ? '摄像头' : '麦克风'}权限被拒绝。请在浏览器设置中允许访问。`;
      case 'prompt':
        return `需要${type === 'camera' ? '摄像头' : '麦克风'}权限。点击允许以继续。`;
      default:
        return `正在检查${type === 'camera' ? '摄像头' : '麦克风'}权限...`;
    }
  }, [permissions]);

  /**
   * Auto-detect capabilities and permissions on mount
   */
  useEffect(() => {
    if (!autoDetect) return;

    const initialize = async () => {
      try {
        await Promise.all([
          detectCapabilities(),
          checkPermissions(),
        ]);
      } catch (err) {
        console.error('Failed to initialize device permissions:', err);
      }
    };

    initialize();
  }, [autoDetect, detectCapabilities, checkPermissions]);

  /**
   * Listen for permission changes (if supported)
   */
  useEffect(() => {
    if (!permissions || !navigator.permissions?.query) return;

    const handlePermissionChange = () => {
      // Refresh permissions when they change
      checkPermissions().catch(console.error);
    };

    let cameraPermission: PermissionStatus | null = null;
    let micPermission: PermissionStatus | null = null;

    // Set up permission listeners
    const setupListeners = async () => {
      try {
        cameraPermission = await navigator.permissions.query({ 
          name: 'camera' as PermissionName 
        });
        cameraPermission.addEventListener('change', handlePermissionChange);

        micPermission = await navigator.permissions.query({ 
          name: 'microphone' as PermissionName 
        });
        micPermission.addEventListener('change', handlePermissionChange);
      } catch (err) {
        // Permission queries might not be supported
        console.warn('Permission change listeners not supported:', err);
      }
    };

    setupListeners();

    return () => {
      if (cameraPermission) {
        cameraPermission.removeEventListener('change', handlePermissionChange);
      }
      if (micPermission) {
        micPermission.removeEventListener('change', handlePermissionChange);
      }
    };
  }, [permissions, checkPermissions]);

  // Computed properties
  const canUseCamera = Boolean(
    capabilities?.hasCamera && 
    permissions?.camera === 'granted'
  );

  const canUseMicrophone = Boolean(
    capabilities?.hasMicrophone && 
    permissions?.microphone === 'granted'
  );

  const isMobileDevice = Boolean(capabilities?.isMobile);

  return {
    capabilities,
    permissions,
    isLoading,
    error,
    
    // Actions
    detectCapabilities,
    checkPermissions,
    requestPermissions,
    
    // Convenience methods
    hasRequiredPermissions,
    canUseCamera,
    canUseMicrophone,
    isMobileDevice,
    getPermissionMessage,
  };
}