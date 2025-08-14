import { render, screen } from '@testing-library/react';
import { FileUploadZone } from './FileUploadZone';

// Mock the fileManagementService
vi.mock('@/services/fileManagementService', () => ({
  FileManagementService: {
    validateFileBeforeUpload: vi.fn(),
    uploadFileWithRetry: vi.fn(),
    getFileCategory: vi.fn(() => 'multimodal-video')
  }
}));

describe('FileUploadZone', () => {
  const mockOnFileSelect = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders upload zone correctly', () => {
    render(
      <FileUploadZone onFileSelect={mockOnFileSelect} />
    );

    expect(screen.getByText('点击或拖拽文件到此处上传')).toBeInTheDocument();
    expect(screen.getByText('支持图片、视频和音频文件，最大 100MB')).toBeInTheDocument();
    expect(screen.getByText('选择文件')).toBeInTheDocument();
  });

  test('shows correct file size limit in description', () => {
    const maxSize = 50 * 1024 * 1024; // 50MB
    render(
      <FileUploadZone 
        onFileSelect={mockOnFileSelect} 
        maxSize={maxSize}
      />
    );

    expect(screen.getByText('支持图片、视频和音频文件，最大 50MB')).toBeInTheDocument();
  });
});