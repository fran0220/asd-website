interface FileUploadRequest {
  file: File;
  category: string;
  description?: string;
}

interface FileUploadResponse {
  success: boolean;
  data: {
    id: string;
    fileName: string;
    ossUrl: string;
    fileSize: number;
    fileType: string;
  };
  message: string;
}

interface UploadProgressCallback {
  (progress: number): void;
}

class FileManagementService {
  private static baseUrl = '/api/v1/file-management';

  static async uploadFile(
    request: FileUploadRequest,
    onProgress?: UploadProgressCallback
  ): Promise<FileUploadResponse> {
    try {
      const formData = new FormData();
      formData.append('file', request.file);
      formData.append('category', request.category);
      if (request.description) {
        formData.append('description', request.description);
      }

      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Track upload progress
        if (onProgress) {
          xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
              const progress = Math.round((e.loaded / e.total) * 100);
              onProgress(progress);
            }
          });
        }

        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              const validatedResponse = this.validateUploadResponse(response);
              resolve(validatedResponse);
            } catch (error) {
              reject(new Error('Invalid response format from server'));
            }
          } else {
            reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Network error during file upload'));
        });

        xhr.addEventListener('abort', () => {
          reject(new Error('File upload was aborted'));
        });

        xhr.open('POST', `${this.baseUrl}/upload`);
        xhr.send(formData);
      });
    } catch (error) {
      console.error('File upload service error:', error);
      throw error;
    }
  }

  static async uploadFileWithRetry(
    request: FileUploadRequest,
    onProgress?: UploadProgressCallback,
    maxRetries: number = 3
  ): Promise<FileUploadResponse> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.uploadFile(request, onProgress);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        
        if (attempt === maxRetries) {
          break;
        }

        // Wait before retry (exponential backoff)
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
        await new Promise(resolve => setTimeout(resolve, delay));
        
        console.warn(`File upload attempt ${attempt} failed, retrying...`);
      }
    }

    throw lastError!;
  }

  private static validateUploadResponse(data: unknown): FileUploadResponse {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid upload response format');
    }

    const { success, data: responseData, message } = data;

    if (typeof success !== 'boolean') {
      throw new Error('Invalid success field in response');
    }

    if (!success) {
      throw new Error(message || 'Upload failed');
    }

    if (!responseData || typeof responseData !== 'object') {
      throw new Error('Invalid data field in response');
    }

    const { id, fileName, ossUrl, fileSize, fileType } = responseData;

    if (typeof id !== 'string' || !id.trim()) {
      throw new Error('Invalid file ID in response');
    }

    if (typeof fileName !== 'string' || !fileName.trim()) {
      throw new Error('Invalid file name in response');
    }

    if (typeof ossUrl !== 'string' || !ossUrl.trim()) {
      throw new Error('Invalid file URL in response');
    }

    if (typeof fileSize !== 'number' || fileSize <= 0) {
      throw new Error('Invalid file size in response');
    }

    if (typeof fileType !== 'string' || !fileType.trim()) {
      throw new Error('Invalid file type in response');
    }

    return {
      success: true,
      data: {
        id: id.trim(),
        fileName: fileName.trim(),
        ossUrl: ossUrl.trim(),
        fileSize,
        fileType: fileType.trim()
      },
      message: typeof message === 'string' ? message : 'Upload successful'
    };
  }

  static validateFileBeforeUpload(file: File, maxSize: number = 100 * 1024 * 1024): void {
    // Check file size
    if (file.size > maxSize) {
      throw new Error(`文件大小不能超过 ${Math.round(maxSize / (1024 * 1024))}MB`);
    }

    // Check if file has valid name
    if (!file.name || file.name.trim() === '') {
      throw new Error('文件名不能为空');
    }

    // Basic file type validation
    const validTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'video/mp4', 'video/avi', 'video/mov', 'video/webm', 'video/quicktime',
      'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/webm'
    ];

    if (!validTypes.includes(file.type)) {
      throw new Error('不支持的文件格式，请选择图片、视频或音频文件');
    }
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static getFileCategory(file: File): string {
    if (file.type.startsWith('image/')) {
      return 'multimodal-image';
    } else if (file.type.startsWith('video/')) {
      return 'multimodal-video';
    } else if (file.type.startsWith('audio/')) {
      return 'multimodal-audio';
    } else {
      return 'multimodal-other';
    }
  }
}

export { FileManagementService };
export type { FileUploadRequest, FileUploadResponse, UploadProgressCallback };