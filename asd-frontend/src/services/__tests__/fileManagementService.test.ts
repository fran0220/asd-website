import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { FileManagementService } from '../fileManagementService';
import type { FileUploadRequest } from '../fileManagementService';

// Mock fetch
global.fetch = vi.fn();

describe('FileManagementService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('uploadFile', () => {
    it('successfully uploads a file', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse = {
        id: 'file-123',
        name: 'test.jpg',
        url: 'https://example.com/files/test.jpg',
        size: mockFile.size,
        type: 'image/jpeg',
        uploadedAt: '2023-01-01T00:00:00Z',
      };

      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(mockResponse),
      });

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Test file',
      };

      const result = await FileManagementService.uploadFile(request);

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/v1/files/upload',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        })
      );
    });

    it('calls progress callback during upload', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const mockProgressCallback = vi.fn();
      
      // Mock XMLHttpRequest for progress tracking
      const mockXHR = {
        open: vi.fn(),
        setRequestHeader: vi.fn(),
        send: vi.fn(),
        addEventListener: vi.fn(),
        upload: {
          addEventListener: vi.fn(),
        },
        status: 200,
        response: JSON.stringify({
          id: 'file-123',
          name: 'test.jpg',
          url: 'https://example.com/files/test.jpg',
        }),
      };

      global.XMLHttpRequest = vi.fn(() => mockXHR) as any;

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Test file',
      };

      // Trigger the upload
      const uploadPromise = FileManagementService.uploadFile(request, mockProgressCallback);

      // Simulate progress events
      const progressHandler = mockXHR.upload.addEventListener.mock.calls
        .find(([event]) => event === 'progress')?.[1];
      
      if (progressHandler) {
        progressHandler({ 
          loaded: 50, 
          total: 100, 
          lengthComputable: true 
        });
      }

      // Simulate load event
      const loadHandler = mockXHR.addEventListener.mock.calls
        .find(([event]) => event === 'load')?.[1];
      
      if (loadHandler) {
        loadHandler();
      }

      await uploadPromise;

      expect(mockProgressCallback).toHaveBeenCalledWith(50);
    });

    it('validates file size', async () => {
      // Create a file that's too large (> 100MB)
      const largeContent = 'x'.repeat(101 * 1024 * 1024);
      const mockFile = new File([largeContent], 'large.jpg', { type: 'image/jpeg' });

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Large file',
      };

      await expect(FileManagementService.uploadFile(request))
        .rejects
        .toThrow('File size exceeds maximum limit of 100MB');
    });

    it('validates file type', async () => {
      const mockFile = new File(['test content'], 'test.exe', { type: 'application/exe' });

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Executable file',
      };

      await expect(FileManagementService.uploadFile(request))
        .rejects
        .toThrow('File type application/exe is not allowed');
    });

    it('handles upload errors', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });

      (global.fetch as any).mockResolvedValue({
        ok: false,
        status: 500,
        text: vi.fn().mockResolvedValue('Internal Server Error'),
      });

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Test file',
      };

      await expect(FileManagementService.uploadFile(request))
        .rejects
        .toThrow('Upload failed: Internal Server Error');
    });

    it('handles network errors', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });

      (global.fetch as any).mockRejectedValue(new Error('Network error'));

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Test file',
      };

      await expect(FileManagementService.uploadFile(request))
        .rejects
        .toThrow('Upload failed: Network error');
    });
  });

  describe('uploadFileWithRetry', () => {
    it('retries upload on failure', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse = {
        id: 'file-123',
        name: 'test.jpg',
        url: 'https://example.com/files/test.jpg',
      };

      // First call fails, second succeeds
      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          text: vi.fn().mockResolvedValue('Server Error'),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: vi.fn().mockResolvedValue(mockResponse),
        });

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Test file',
      };

      const result = await FileManagementService.uploadFileWithRetry(request, undefined, 3);

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('fails after max retries', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });

      // All calls fail
      (global.fetch as any).mockResolvedValue({
        ok: false,
        status: 500,
        text: vi.fn().mockResolvedValue('Server Error'),
      });

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Test file',
      };

      await expect(FileManagementService.uploadFileWithRetry(request, undefined, 2))
        .rejects
        .toThrow('Upload failed after 2 attempts: Upload failed: Server Error');

      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('calls progress callback during retry attempts', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const mockProgressCallback = vi.fn();
      const mockResponse = {
        id: 'file-123',
        name: 'test.jpg',
        url: 'https://example.com/files/test.jpg',
      };

      // Mock XMLHttpRequest for progress tracking
      const mockXHR = {
        open: vi.fn(),
        setRequestHeader: vi.fn(),
        send: vi.fn(),
        addEventListener: vi.fn(),
        upload: {
          addEventListener: vi.fn(),
        },
        status: 200,
        response: JSON.stringify(mockResponse),
      };

      global.XMLHttpRequest = vi.fn(() => mockXHR) as any;

      const request: FileUploadRequest = {
        file: mockFile,
        category: 'analysis',
        description: 'Test file',
      };

      const uploadPromise = FileManagementService.uploadFileWithRetry(
        request, 
        mockProgressCallback, 
        3
      );

      // Simulate load event
      const loadHandler = mockXHR.addEventListener.mock.calls
        .find(([event]) => event === 'load')?.[1];
      
      if (loadHandler) {
        loadHandler();
      }

      await uploadPromise;

      expect(mockProgressCallback).toHaveBeenCalled();
    });
  });

  describe('deleteFile', () => {
    it('successfully deletes a file', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
      });

      await FileManagementService.deleteFile('file-123');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/v1/files/file-123',
        { method: 'DELETE' }
      );
    });

    it('handles delete errors', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: false,
        status: 404,
        text: vi.fn().mockResolvedValue('File not found'),
      });

      await expect(FileManagementService.deleteFile('file-123'))
        .rejects
        .toThrow('Delete failed: File not found');
    });
  });

  describe('getFile', () => {
    it('successfully retrieves file info', async () => {
      const mockFileInfo = {
        id: 'file-123',
        name: 'test.jpg',
        url: 'https://example.com/files/test.jpg',
        size: 1024,
        type: 'image/jpeg',
      };

      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(mockFileInfo),
      });

      const result = await FileManagementService.getFile('file-123');

      expect(result).toEqual(mockFileInfo);
      expect(global.fetch).toHaveBeenCalledWith('/api/v1/files/file-123');
    });

    it('handles file not found', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: false,
        status: 404,
        text: vi.fn().mockResolvedValue('File not found'),
      });

      await expect(FileManagementService.getFile('file-123'))
        .rejects
        .toThrow('Failed to get file: File not found');
    });
  });

  describe('validation methods', () => {
    describe('isValidFileSize', () => {
      it('validates file size correctly', () => {
        const smallFile = new File(['test'], 'small.txt', { type: 'text/plain' });
        const largeFile = new File(['x'.repeat(101 * 1024 * 1024)], 'large.txt', { type: 'text/plain' });

        expect(FileManagementService.isValidFileSize(smallFile)).toBe(true);
        expect(FileManagementService.isValidFileSize(largeFile)).toBe(false);
      });

      it('uses custom max size when provided', () => {
        const file = new File(['x'.repeat(5 * 1024 * 1024)], 'test.txt', { type: 'text/plain' });

        expect(FileManagementService.isValidFileSize(file, 10 * 1024 * 1024)).toBe(true);
        expect(FileManagementService.isValidFileSize(file, 1 * 1024 * 1024)).toBe(false);
      });
    });

    describe('isValidFileType', () => {
      it('validates allowed file types correctly', () => {
        const imageFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const videoFile = new File(['test'], 'test.mp4', { type: 'video/mp4' });
        const audioFile = new File(['test'], 'test.mp3', { type: 'audio/mpeg' });
        const executableFile = new File(['test'], 'test.exe', { type: 'application/exe' });

        expect(FileManagementService.isValidFileType(imageFile)).toBe(true);
        expect(FileManagementService.isValidFileType(videoFile)).toBe(true);
        expect(FileManagementService.isValidFileType(audioFile)).toBe(true);
        expect(FileManagementService.isValidFileType(executableFile)).toBe(false);
      });

      it('uses custom allowed types when provided', () => {
        const imageFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const textFile = new File(['test'], 'test.txt', { type: 'text/plain' });

        expect(FileManagementService.isValidFileType(imageFile, ['image/*'])).toBe(true);
        expect(FileManagementService.isValidFileType(textFile, ['image/*'])).toBe(false);
      });
    });

    describe('validateFileForUpload', () => {
      it('passes validation for valid files', () => {
        const validFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });

        expect(() => FileManagementService.validateFileForUpload(validFile)).not.toThrow();
      });

      it('throws for invalid file size', () => {
        const largeFile = new File(['x'.repeat(101 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });

        expect(() => FileManagementService.validateFileForUpload(largeFile))
          .toThrow('File size exceeds maximum limit');
      });

      it('throws for invalid file type', () => {
        const executableFile = new File(['test'], 'test.exe', { type: 'application/exe' });

        expect(() => FileManagementService.validateFileForUpload(executableFile))
          .toThrow('File type application/exe is not allowed');
      });
    });
  });

  describe('generateFileHash', () => {
    it('generates consistent hash for same file content', async () => {
      const file1 = new File(['test content'], 'test1.txt', { type: 'text/plain' });
      const file2 = new File(['test content'], 'test2.txt', { type: 'text/plain' });

      const hash1 = await FileManagementService.generateFileHash(file1);
      const hash2 = await FileManagementService.generateFileHash(file2);

      expect(hash1).toBe(hash2);
      expect(hash1).toBeTruthy();
    });

    it('generates different hash for different file content', async () => {
      const file1 = new File(['content 1'], 'test1.txt', { type: 'text/plain' });
      const file2 = new File(['content 2'], 'test2.txt', { type: 'text/plain' });

      const hash1 = await FileManagementService.generateFileHash(file1);
      const hash2 = await FileManagementService.generateFileHash(file2);

      expect(hash1).not.toBe(hash2);
    });
  });
});