import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@/test-utils';
import { BrowserRouter } from 'react-router-dom';
import { MultimodalAnalysisPage } from '@/pages/features/MultimodalAnalysisPage';
import { AnalysisProgressPage } from '@/pages/features/AnalysisProgressPage';
import { MultimodalResultsPage } from '@/pages/features/MultimodalResultsPage';
import { useMultimodalAnalysisStore } from '@/stores/multimodalAnalysisStore';

// Mock services
vi.mock('@/services/fileManagementService', () => ({
  FileManagementService: {
    uploadFile: vi.fn(),
    uploadFileWithRetry: vi.fn(),
    validateFileForUpload: vi.fn(),
    isValidFileSize: vi.fn(() => true),
    isValidFileType: vi.fn(() => true),
  },
}));

vi.mock('@/services/multimodalAnalysisService', () => ({
  MultimodalAnalysisService: {
    submitAnalysis: vi.fn(),
    getAnalysisStatus: vi.fn(),
    getAnalysisResult: vi.fn(),
  },
}));

vi.mock('@/services/deviceCapabilityService', () => ({
  DeviceCapabilityService: {
    getOptimalConstraints: vi.fn(),
    detectCapabilities: vi.fn(),
  },
}));

// Mock notification service
vi.mock('@/services/notificationService', () => ({
  NotificationService: {
    connect: vi.fn(),
    disconnect: vi.fn(),
    subscribe: vi.fn(),
  },
}));

// Mock hooks
vi.mock('@/hooks/useDevicePermissions', () => ({
  useDevicePermissions: () => ({
    capabilities: {
      hasCamera: true,
      hasMicrophone: true,
      cameras: [],
      microphones: [],
    },
    permissions: {
      camera: 'granted',
      microphone: 'granted',
    },
    isLoading: false,
    error: null,
    canUseCamera: true,
    canUseMicrophone: true,
    requestPermissions: vi.fn().mockResolvedValue({ success: true }),
  }),
}));

vi.mock('@/hooks/useNotifications', () => ({
  useNotifications: () => ({
    notifications: [],
    unreadCount: 0,
    isConnected: true,
    connectionStatus: { reconnectAttempts: 0 },
    markAsRead: vi.fn(),
    clearNotifications: vi.fn(),
  }),
}));

// Mock navigator.mediaDevices
const mockGetUserMedia = vi.fn();
Object.defineProperty(navigator, 'mediaDevices', {
  value: { getUserMedia: mockGetUserMedia },
  writable: true,
});

// Mock MediaRecorder
global.MediaRecorder = class MockMediaRecorder {
  static isTypeSupported = vi.fn(() => true);
  constructor(public stream: MediaStream) {}
  ondataavailable: ((event: BlobEvent) => void) | null = null;
  onstop: (() => void) | null = null;
  state: 'inactive' | 'recording' | 'paused' = 'inactive';
  start = vi.fn(() => { this.state = 'recording'; });
  stop = vi.fn(() => { 
    this.state = 'inactive';
    if (this.onstop) this.onstop();
  });
} as any;

// Mock search params
const mockUseSearchParams = vi.fn(() => [new URLSearchParams(), vi.fn()]);
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useSearchParams: mockUseSearchParams,
    useNavigate: () => vi.fn(),
  };
});

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
);

describe('Multimodal Analysis End-to-End Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMultimodalAnalysisStore.getState().clearAll();
    
    // Setup default mocks
    mockGetUserMedia.mockResolvedValue({
      getTracks: () => [{ stop: vi.fn() }],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Complete Analysis Workflow', () => {
    it('completes full analysis workflow from upload to results', async () => {
      // Mock services
      const { FileManagementService } = await import('@/services/fileManagementService');
      const { MultimodalAnalysisService } = await import('@/services/multimodalAnalysisService');

      const mockUploadResponse = {
        id: 'file-123',
        name: 'test.jpg',
        url: 'https://example.com/test.jpg',
        size: 1024,
        type: 'image/jpeg',
        uploadedAt: '2023-01-01T00:00:00Z',
      };

      const mockAnalysisResponse = {
        analysisId: 'analysis-456',
        status: 'submitted',
        estimatedCompletionTime: '2023-01-01T00:05:00Z',
      };

      FileManagementService.uploadFileWithRetry = vi.fn().mockResolvedValue(mockUploadResponse);
      MultimodalAnalysisService.submitAnalysis = vi.fn().mockResolvedValue(mockAnalysisResponse);

      // Render MultimodalAnalysisPage
      render(
        <TestWrapper>
          <MultimodalAnalysisPage />
        </TestWrapper>
      );

      // Step 1: Upload file
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      expect(fileInput).toBeInTheDocument();

      const testFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      fireEvent.change(fileInput, { target: { files: [testFile] } });

      // Wait for file to be uploaded
      await waitFor(() => {
        expect(FileManagementService.uploadFileWithRetry).toHaveBeenCalledWith(
          expect.objectContaining({
            file: testFile,
            category: 'multimodal_analysis',
          }),
          expect.any(Function),
          3
        );
      });

      // Step 2: Fill context information
      const ageInput = screen.getByLabelText(/年龄/i);
      fireEvent.change(ageInput, { target: { value: '5' } });

      const genderSelect = screen.getByLabelText(/性别/i);
      fireEvent.change(genderSelect, { target: { value: 'male' } });

      const contextTextarea = screen.getByLabelText(/观察环境/i);
      fireEvent.change(contextTextarea, { target: { value: '家庭环境' } });

      // Step 3: Submit analysis
      const submitButton = screen.getByRole('button', { name: /开始分析/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(MultimodalAnalysisService.submitAnalysis).toHaveBeenCalledWith({
          fileIds: ['file-123'],
          contextInfo: {
            childAge: '5',
            childGender: 'male',
            observationContext: '家庭环境',
          },
        });
      });

      // Verify store state is updated
      const storeState = useMultimodalAnalysisStore.getState();
      expect(storeState.currentAnalysisId).toBe('analysis-456');
      expect(storeState.uploadedFiles).toHaveLength(1);
      expect(storeState.uploadedFiles[0].id).toBe('file-123');
      expect(storeState.contextInfo.childAge).toBe('5');
    });

    it('handles file upload errors gracefully', async () => {
      const { FileManagementService } = await import('@/services/fileManagementService');

      FileManagementService.uploadFileWithRetry = vi.fn().mockRejectedValue(
        new Error('Upload failed: Network error')
      );

      render(
        <TestWrapper>
          <MultimodalAnalysisPage />
        </TestWrapper>
      );

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      const testFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      
      fireEvent.change(fileInput, { target: { files: [testFile] } });

      await waitFor(() => {
        expect(screen.getByText(/上传失败/i)).toBeInTheDocument();
      });

      // Verify store error state
      const storeState = useMultimodalAnalysisStore.getState();
      expect(storeState.error).toContain('Upload failed');
    });

    it('prevents submission without uploaded files', async () => {
      render(
        <TestWrapper>
          <MultimodalAnalysisPage />
        </TestWrapper>
      );

      const submitButton = screen.getByRole('button', { name: /开始分析/i });
      expect(submitButton).toBeDisabled();

      // Even after filling context info, should still be disabled
      const ageInput = screen.getByLabelText(/年龄/i);
      fireEvent.change(ageInput, { target: { value: '5' } });

      expect(submitButton).toBeDisabled();
    });
  });

  describe('Analysis Progress Tracking', () => {
    beforeEach(() => {
      // Setup store with analysis in progress
      const store = useMultimodalAnalysisStore.getState();
      store.setCurrentAnalysisId('analysis-456');
      store.setAnalyzing(true);
    });

    it('displays progress tracking interface', async () => {
      const { MultimodalAnalysisService } = await import('@/services/multimodalAnalysisService');

      const mockStatusResponse = {
        analysisId: 'analysis-456',
        status: 'processing',
        progress: 60,
        message: 'Processing video data',
        estimatedTimeRemaining: 120,
        currentStep: 'video_analysis',
      };

      MultimodalAnalysisService.getAnalysisStatus = vi.fn().mockResolvedValue(mockStatusResponse);

      // Mock search params to include analysis ID
      mockUseSearchParams.mockReturnValue([
        new URLSearchParams('?id=analysis-456'),
        vi.fn(),
      ]);

      render(
        <TestWrapper>
          <AnalysisProgressPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/处理中/i)).toBeInTheDocument();
        expect(screen.getByText(/60%/)).toBeInTheDocument();
        expect(screen.getByText(/Processing video data/i)).toBeInTheDocument();
      });

      expect(MultimodalAnalysisService.getAnalysisStatus).toHaveBeenCalledWith('analysis-456');
    });

    it('handles analysis completion', async () => {
      const { MultimodalAnalysisService } = await import('@/services/multimodalAnalysisService');

      const mockCompletedStatus = {
        analysisId: 'analysis-456',
        status: 'completed',
        progress: 100,
        message: 'Analysis complete',
        estimatedTimeRemaining: 0,
        currentStep: 'completed',
      };

      MultimodalAnalysisService.getAnalysisStatus = vi.fn().mockResolvedValue(mockCompletedStatus);

      mockUseSearchParams.mockReturnValue([
        new URLSearchParams('?id=analysis-456'),
        vi.fn(),
      ]);

      render(
        <TestWrapper>
          <AnalysisProgressPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/分析完成/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /查看结果/i })).toBeInTheDocument();
      });
    });

    it('handles analysis errors', async () => {
      const { MultimodalAnalysisService } = await import('@/services/multimodalAnalysisService');

      const mockFailedStatus = {
        analysisId: 'analysis-456',
        status: 'failed',
        progress: 0,
        message: 'Analysis failed due to invalid file format',
        estimatedTimeRemaining: 0,
        currentStep: 'failed',
      };

      MultimodalAnalysisService.getAnalysisStatus = vi.fn().mockResolvedValue(mockFailedStatus);

      mockUseSearchParams.mockReturnValue([
        new URLSearchParams('?id=analysis-456'),
        vi.fn(),
      ]);

      render(
        <TestWrapper>
          <AnalysisProgressPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/分析失败/i)).toBeInTheDocument();
        expect(screen.getByText(/Analysis failed due to invalid file format/i)).toBeInTheDocument();
      });
    });
  });

  describe('Results Display', () => {
    it('displays comprehensive analysis results', async () => {
      const { MultimodalAnalysisService } = await import('@/services/multimodalAnalysisService');

      const mockResult = {
        id: 'analysis-456',
        status: 'completed',
        submittedAt: '2023-01-01T00:00:00Z',
        completedAt: '2023-01-01T00:05:00Z',
        result: {
          confidence: 85,
          overallAssessment: '分析显示典型的发育模式',
          behaviorAnalysis: {
            socialInteraction: {
              score: 80,
              observations: ['良好的眼神接触', '对名字有反应'],
              keyMoments: [
                { timestamp: 30, description: '孩子建立眼神接触', significance: 'high' as const },
              ],
            },
            communication: {
              score: 75,
              observations: ['使用手势', '语言交流有限'],
              keyMoments: [],
            },
            restrictedBehaviors: {
              score: 70,
              observations: ['一些重复性动作'],
              keyMoments: [],
            },
          },
          dsmCriteria: [
            { criterion: '社交沟通', score: 80, confidence: 85 },
            { criterion: '限制性行为', score: 70, confidence: 80 },
          ],
          recommendations: ['继续监测社交发展'],
          nextSteps: ['跟进专家评估'],
        },
      };

      MultimodalAnalysisService.getAnalysisResult = vi.fn().mockResolvedValue(mockResult);

      mockUseSearchParams.mockReturnValue([
        new URLSearchParams('?id=analysis-456'),
        vi.fn(),
      ]);

      render(
        <TestWrapper>
          <MultimodalResultsPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/多模态DSM-5分析报告/i)).toBeInTheDocument();
        expect(screen.getByText(/置信度: 85%/i)).toBeInTheDocument();
        expect(screen.getByText(/分析显示典型的发育模式/i)).toBeInTheDocument();
      });

      // Check behavior analysis tabs
      expect(screen.getByText(/社交互动/i)).toBeInTheDocument();
      expect(screen.getByText(/沟通交流/i)).toBeInTheDocument();
      expect(screen.getByText(/限制性行为/i)).toBeInTheDocument();

      // Check DSM-5 criteria
      expect(screen.getByText(/DSM-5标准评估/i)).toBeInTheDocument();
      expect(screen.getByText(/社交沟通/i)).toBeInTheDocument();

      // Check recommendations
      expect(screen.getByText(/建议事项/i)).toBeInTheDocument();
      expect(screen.getByText(/继续监测社交发展/i)).toBeInTheDocument();

      // Check next steps
      expect(screen.getByText(/后续步骤/i)).toBeInTheDocument();
      expect(screen.getByText(/跟进专家评估/i)).toBeInTheDocument();
    });

    it('handles missing analysis results', async () => {
      const { MultimodalAnalysisService } = await import('@/services/multimodalAnalysisService');

      MultimodalAnalysisService.getAnalysisResult = vi.fn().mockRejectedValue(
        new Error('Analysis not found')
      );

      mockUseSearchParams.mockReturnValue([
        new URLSearchParams('?id=nonexistent'),
        vi.fn(),
      ]);

      render(
        <TestWrapper>
          <MultimodalResultsPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/Analysis not found/i)).toBeInTheDocument();
      });
    });

    it('allows exporting and sharing results', async () => {
      const { MultimodalAnalysisService } = await import('@/services/multimodalAnalysisService');

      const mockResult = {
        id: 'analysis-456',
        status: 'completed',
        result: {
          confidence: 85,
          overallAssessment: 'Test assessment',
          behaviorAnalysis: {
            socialInteraction: { score: 80, observations: [], keyMoments: [] },
            communication: { score: 75, observations: [], keyMoments: [] },
            restrictedBehaviors: { score: 70, observations: [], keyMoments: [] },
          },
          dsmCriteria: [],
          recommendations: [],
          nextSteps: [],
        },
      };

      MultimodalAnalysisService.getAnalysisResult = vi.fn().mockResolvedValue(mockResult);

      // Mock URL.createObjectURL and document.createElement
      global.URL.createObjectURL = vi.fn(() => 'blob:url');
      global.URL.revokeObjectURL = vi.fn();
      
      const mockAnchor = {
        href: '',
        download: '',
        click: vi.fn(),
      };
      vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as any);
      vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockAnchor as any);
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockAnchor as any);

      mockUseSearchParams.mockReturnValue([
        new URLSearchParams('?id=analysis-456'),
        vi.fn(),
      ]);

      render(
        <TestWrapper>
          <MultimodalResultsPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /导出报告/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /分享/i })).toBeInTheDocument();
      });

      // Test export functionality
      const exportButton = screen.getByRole('button', { name: /导出报告/i });
      fireEvent.click(exportButton);

      expect(mockAnchor.click).toHaveBeenCalled();
      expect(mockAnchor.download).toContain('multimodal-analysis-analysis-456.json');
    });
  });

  describe('State Persistence', () => {
    it('maintains analysis state across page refreshes', async () => {
      // Mock localStorage
      const mockSessionData = {
        analysisId: 'analysis-456',
        uploadedFiles: [{
          id: 'file-123',
          name: 'test.jpg',
          type: 'photo' as const,
          url: 'https://example.com/test.jpg',
          size: 1024,
          uploadedAt: '2023-01-01T00:00:00Z',
        }],
        contextInfo: {
          childAge: '5',
          childGender: 'male',
        },
        startedAt: '2023-01-01T00:00:00Z',
      };

      Storage.prototype.getItem = vi.fn((key) => {
        if (key === 'multimodal-analysis-store') {
          return JSON.stringify({
            state: {
              analysisHistory: [],
              contextInfo: mockSessionData.contextInfo,
            },
            version: 0,
          });
        }
        return null;
      });

      // Re-render component to trigger rehydration
      render(
        <TestWrapper>
          <MultimodalAnalysisPage />
        </TestWrapper>
      );

      // Verify context info is restored
      const ageInput = screen.getByLabelText(/年龄/i) as HTMLInputElement;
      expect(ageInput.value).toBe('5');

      const genderSelect = screen.getByLabelText(/性别/i) as HTMLSelectElement;
      expect(genderSelect.value).toBe('male');
    });
  });
});