import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@/test-utils';
import { MediaCapture } from '../MediaCapture';

// Mock the DeviceCapabilityService
vi.mock('@/services/deviceCapabilityService', () => ({
  DeviceCapabilityService: {
    getOptimalConstraints: vi.fn(),
  },
}));

// Mock the PermissionGuard component
vi.mock('../PermissionGuard', () => ({
  PermissionGuard: ({ children, onPermissionsGranted }: any) => (
    <div data-testid="permission-guard">
      <button onClick={onPermissionsGranted} data-testid="mock-grant-permissions">
        Grant Permissions
      </button>
      {children}
    </div>
  ),
}));

// Mock navigator.mediaDevices
const mockGetUserMedia = vi.fn();
const mockEnumerateDevices = vi.fn();
const mockMediaDevices = {
  getUserMedia: mockGetUserMedia,
  enumerateDevices: mockEnumerateDevices,
};

Object.defineProperty(navigator, 'mediaDevices', {
  value: mockMediaDevices,
  writable: true,
});

// Mock MediaRecorder
class MockMediaRecorder {
  static isTypeSupported = vi.fn(() => true);
  
  constructor(public stream: MediaStream, public options?: MediaRecorderOptions) {}
  
  ondataavailable: ((event: BlobEvent) => void) | null = null;
  onstop: (() => void) | null = null;
  onstart: (() => void) | null = null;
  
  state: 'inactive' | 'recording' | 'paused' = 'inactive';
  
  start = vi.fn(() => {
    this.state = 'recording';
    if (this.onstart) this.onstart();
  });
  
  stop = vi.fn(() => {
    this.state = 'inactive';
    if (this.onstop) this.onstop();
  });
  
  pause = vi.fn(() => {
    this.state = 'paused';
  });
  
  resume = vi.fn(() => {
    this.state = 'recording';
  });
}

global.MediaRecorder = MockMediaRecorder as any;

// Mock video element methods
HTMLVideoElement.prototype.play = vi.fn();
HTMLVideoElement.prototype.pause = vi.fn();

// Mock canvas methods
HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  drawImage: vi.fn(),
}));
HTMLCanvasElement.prototype.toBlob = vi.fn((callback) => {
  const mockBlob = new Blob(['test'], { type: 'image/jpeg' });
  callback(mockBlob);
});

describe('MediaCapture', () => {
  const mockOnMediaCaptured = vi.fn();
  
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Setup default mocks
    mockGetUserMedia.mockResolvedValue({
      getTracks: vi.fn(() => [{ stop: vi.fn() }]),
    } as any);
    
    const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
    DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
      video: true,
      audio: false,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Photo Mode', () => {
    it('renders permission guard for photo capture', () => {
      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="photo" 
        />
      );

      expect(screen.getByTestId('permission-guard')).toBeInTheDocument();
    });

    it('initializes video stream when permissions are granted', async () => {
      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="photo" 
        />
      );

      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        expect(mockGetUserMedia).toHaveBeenCalled();
      });
    });

    it('displays photo capture button when stream is ready', async () => {
      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="photo" 
        />
      );

      // Grant permissions
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /拍照/i })).toBeInTheDocument();
      });
    });

    it('captures photo when photo button is clicked', async () => {
      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="photo" 
        />
      );

      // Grant permissions
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        const photoButton = screen.getByRole('button', { name: /拍照/i });
        fireEvent.click(photoButton);
      });

      await waitFor(() => {
        expect(mockOnMediaCaptured).toHaveBeenCalledWith(
          expect.any(File)
        );
      });
    });

    it('stops stream when close button is clicked', async () => {
      const mockTrack = { stop: vi.fn() };
      const mockStream = {
        getTracks: vi.fn(() => [mockTrack]),
      };
      mockGetUserMedia.mockResolvedValue(mockStream as any);

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="photo" 
        />
      );

      // Grant permissions
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        const closeButton = screen.getByRole('button', { name: /关闭/i });
        fireEvent.click(closeButton);
      });

      expect(mockTrack.stop).toHaveBeenCalled();
    });
  });

  describe('Video Mode', () => {
    it('renders permission guard for video capture', () => {
      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      expect(screen.getByTestId('permission-guard')).toBeInTheDocument();
    });

    it('displays start recording button when stream is ready', async () => {
      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: true,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      // Grant permissions
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /开始录制/i })).toBeInTheDocument();
      });
    });

    it('starts recording when record button is clicked', async () => {
      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: true,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      // Grant permissions
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(async () => {
        const recordButton = screen.getByRole('button', { name: /开始录制/i });
        fireEvent.click(recordButton);
      });

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /暂停/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /停止/i })).toBeInTheDocument();
      });
    });

    it('pauses and resumes recording', async () => {
      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: true,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      // Grant permissions and start recording
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(async () => {
        const recordButton = screen.getByRole('button', { name: /开始录制/i });
        fireEvent.click(recordButton);
      });

      // Pause recording
      await waitFor(() => {
        const pauseButton = screen.getByRole('button', { name: /暂停/i });
        fireEvent.click(pauseButton);
      });

      // Should show resume button
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /继续/i })).toBeInTheDocument();
      });

      // Resume recording
      const resumeButton = screen.getByRole('button', { name: /继续/i });
      fireEvent.click(resumeButton);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /暂停/i })).toBeInTheDocument();
      });
    });

    it('stops recording and calls onMediaCaptured', async () => {
      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: true,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      // Grant permissions and start recording
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(async () => {
        const recordButton = screen.getByRole('button', { name: /开始录制/i });
        fireEvent.click(recordButton);
      });

      // Stop recording
      await waitFor(() => {
        const stopButton = screen.getByRole('button', { name: /停止/i });
        fireEvent.click(stopButton);
      });

      // Should call onMediaCaptured when recording stops
      await waitFor(() => {
        expect(mockOnMediaCaptured).toHaveBeenCalledWith(
          expect.any(File)
        );
      });
    });
  });

  describe('Audio Mode', () => {
    it('renders permission guard for audio capture', () => {
      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="audio" 
        />
      );

      expect(screen.getByTestId('permission-guard')).toBeInTheDocument();
    });

    it('displays start recording button for audio mode', async () => {
      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: false,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="audio" 
        />
      );

      // Grant permissions
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /开始录制/i })).toBeInTheDocument();
      });
    });

    it('does not show video element in audio mode', async () => {
      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: false,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="audio" 
        />
      );

      // Grant permissions
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        const videoElement = document.querySelector('video');
        expect(videoElement).not.toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles getUserMedia errors gracefully', async () => {
      const mockError = new DOMException('Permission denied', 'NotAllowedError');
      mockGetUserMedia.mockRejectedValue(mockError);

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      // Grant permissions (which should fail)
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        expect(screen.getByText(/用户拒绝了摄像头\/麦克风权限/)).toBeInTheDocument();
      });
    });

    it('handles device not found error', async () => {
      const mockError = new DOMException('Device not found', 'NotFoundError');
      mockGetUserMedia.mockRejectedValue(mockError);

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="photo" 
        />
      );

      // Grant permissions (which should fail)
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(() => {
        expect(screen.getByText(/未找到摄像头或麦克风设备/)).toBeInTheDocument();
      });
    });

    it('handles MediaRecorder errors', async () => {
      // Mock MediaRecorder constructor to throw
      const originalMediaRecorder = global.MediaRecorder;
      global.MediaRecorder = vi.fn(() => {
        throw new Error('MediaRecorder not supported');
      }) as any;

      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: true,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      // Grant permissions and try to start recording
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(async () => {
        const recordButton = screen.getByRole('button', { name: /开始录制/i });
        fireEvent.click(recordButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/开始录制失败/)).toBeInTheDocument();
      });

      // Restore original MediaRecorder
      global.MediaRecorder = originalMediaRecorder;
    });
  });

  describe('Recording Timer', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('shows recording timer during video recording', async () => {
      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: true,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      // Grant permissions and start recording
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(async () => {
        const recordButton = screen.getByRole('button', { name: /开始录制/i });
        fireEvent.click(recordButton);
      });

      // Should show initial timer
      await waitFor(() => {
        expect(screen.getByText(/录制中 00:00/)).toBeInTheDocument();
      });

      // Advance timer
      vi.advanceTimersByTime(5000);

      await waitFor(() => {
        expect(screen.getByText(/录制中 00:05/)).toBeInTheDocument();
      });
    });

    it('pauses timer when recording is paused', async () => {
      const { DeviceCapabilityService } = require('@/services/deviceCapabilityService');
      DeviceCapabilityService.getOptimalConstraints.mockResolvedValue({
        video: true,
        audio: true,
      });

      render(
        <MediaCapture 
          onMediaCaptured={mockOnMediaCaptured} 
          captureMode="video" 
        />
      );

      // Grant permissions and start recording
      const grantButton = screen.getByTestId('mock-grant-permissions');
      fireEvent.click(grantButton);

      await waitFor(async () => {
        const recordButton = screen.getByRole('button', { name: /开始录制/i });
        fireEvent.click(recordButton);
      });

      // Advance timer and pause
      vi.advanceTimersByTime(3000);
      
      await waitFor(() => {
        const pauseButton = screen.getByRole('button', { name: /暂停/i });
        fireEvent.click(pauseButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/暂停 00:03/)).toBeInTheDocument();
      });

      // Timer should not advance while paused
      vi.advanceTimersByTime(2000);

      await waitFor(() => {
        expect(screen.getByText(/暂停 00:03/)).toBeInTheDocument();
      });
    });
  });
});