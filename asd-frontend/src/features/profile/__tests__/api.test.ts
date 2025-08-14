import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { 
  useUpdateProfile, 
  useCreateChildProfile, 
  useUpdateChildProfile,
  useCertificationStatus,
  useUploadCertification,
  useChangePassword,
  useChangeEmail
} from '../api';

// Mock Better Auth client
const mockAuthClient = {
  updateUser: vi.fn(),
  changePassword: vi.fn(),
  changeEmail: vi.fn(),
};

vi.mock('../../../lib/auth-client', () => ({
  authClient: mockAuthClient
}));

// Test wrapper with React Query
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('Profile API Hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('useUpdateProfile', () => {
    it('successfully updates profile', async () => {
      const mockUpdatedUser = {
        id: 'user-123',
        name: 'Updated Name',
        email: 'test@example.com'
      };

      mockAuthClient.updateUser.mockResolvedValue({
        data: mockUpdatedUser,
        error: null
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateProfile(), { wrapper });

      const profileData = {
        name: 'Updated Name'
      };

      result.current.mutate(profileData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockAuthClient.updateUser).toHaveBeenCalledWith({
        name: 'Updated Name'
      });
      expect(result.current.data).toEqual(mockUpdatedUser);
    });

    it('handles profile update errors', async () => {
      const errorMessage = 'Update failed';
      mockAuthClient.updateUser.mockResolvedValue({
        data: null,
        error: { message: errorMessage }
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateProfile(), { wrapper });

      result.current.mutate({ name: 'Test' });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error?.message).toBe(errorMessage);
    });

    it('transforms form data correctly', async () => {
      mockAuthClient.updateUser.mockResolvedValue({
        data: { id: 'user-123', name: 'Test' },
        error: null
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateProfile(), { wrapper });

      const formData = {
        name: 'Test Name',
        // Other fields should be filtered out for Better Auth
        phone: '+86 138-0000-0000',
        address: 'Test Address'
      };

      result.current.mutate(formData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Should only pass name to Better Auth
      expect(mockAuthClient.updateUser).toHaveBeenCalledWith({
        name: 'Test Name'
      });
    });
  });

  describe('useChangePassword', () => {
    it('successfully changes password', async () => {
      mockAuthClient.changePassword.mockResolvedValue({
        data: { success: true },
        error: null
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useChangePassword(), { wrapper });

      const passwordData = {
        currentPassword: 'oldpass123',
        newPassword: 'newpass123',
        revokeOtherSessions: true
      };

      result.current.mutate(passwordData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockAuthClient.changePassword).toHaveBeenCalledWith({
        currentPassword: 'oldpass123',
        newPassword: 'newpass123',
        revokeOtherSessions: true
      });
    });

    it('handles password change errors', async () => {
      const errorMessage = 'Current password is incorrect';
      mockAuthClient.changePassword.mockResolvedValue({
        data: null,
        error: { message: errorMessage }
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useChangePassword(), { wrapper });

      result.current.mutate({
        currentPassword: 'wrong',
        newPassword: 'newpass123',
        revokeOtherSessions: true
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error?.message).toBe(errorMessage);
    });
  });

  describe('useChangeEmail', () => {
    it('successfully initiates email change', async () => {
      mockAuthClient.changeEmail.mockResolvedValue({
        data: { success: true },
        error: null
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useChangeEmail(), { wrapper });

      const emailData = {
        newEmail: 'new@example.com',
        callbackURL: '/profile'
      };

      result.current.mutate(emailData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockAuthClient.changeEmail).toHaveBeenCalledWith({
        newEmail: 'new@example.com',
        callbackURL: '/profile'
      });
    });

    it('handles email change errors', async () => {
      const errorMessage = 'Email already exists';
      mockAuthClient.changeEmail.mockResolvedValue({
        data: null,
        error: { message: errorMessage }
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useChangeEmail(), { wrapper });

      result.current.mutate({
        newEmail: 'existing@example.com',
        callbackURL: '/profile'
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error?.message).toBe(errorMessage);
    });
  });

  describe('useCreateChildProfile', () => {
    it('successfully creates child profile', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useCreateChildProfile(), { wrapper });

      const childData = {
        name: '小明',
        age: 8,
        gender: 'male' as const,
        grade: '二年级',
        school: '实验小学',
        interests: '足球,游戏',
        specialNeeds: ''
      };

      result.current.mutate(childData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.name).toBe('小明');
      expect(result.current.data?.age).toBe(8);
      expect(result.current.data?.interests).toEqual(['足球', '游戏']);
    });

    it('handles empty interests string', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useCreateChildProfile(), { wrapper });

      const childData = {
        name: '小红',
        age: 6,
        gender: 'female' as const,
        grade: '大班',
        school: '幼儿园',
        interests: '',
        specialNeeds: ''
      };

      result.current.mutate(childData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.interests).toEqual([]);
    });
  });

  describe('useUpdateChildProfile', () => {
    it('successfully updates child profile', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateChildProfile(), { wrapper });

      const updateData = {
        childId: 'child-123',
        data: {
          name: '小明Updated',
          age: 9,
          gender: 'male' as const,
          grade: '三年级',
          school: '新学校',
          interests: '篮球,阅读',
          specialNeeds: '轻微近视'
        }
      };

      result.current.mutate(updateData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.id).toBe('child-123');
      expect(result.current.data?.name).toBe('小明Updated');
      expect(result.current.data?.interests).toEqual(['篮球', '阅读']);
    });
  });

  describe('useCertificationStatus', () => {
    it('fetches certification status successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useCertificationStatus(), { wrapper });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.overallStatus).toBe('pending');
      expect(result.current.data?.documents).toHaveLength(2);
    });

    it('uses correct cache key', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useCertificationStatus(), { wrapper });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Query should be cached with correct key
      expect(result.current.dataUpdatedAt).toBeGreaterThan(0);
    });
  });

  describe('useUploadCertification', () => {
    it('successfully uploads certification document', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUploadCertification(), { wrapper });

      const mockFile = new File(['test'], 'test.pdf', { type: 'application/pdf' });
      const uploadData = {
        type: 'education' as const,
        name: '学历证明',
        notes: '扫描件',
        file: mockFile
      };

      result.current.mutate(uploadData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.name).toBe('学历证明');
      expect(result.current.data?.type).toBe('education');
      expect(result.current.data?.status).toBe('pending');
      expect(result.current.data?.notes).toBe('扫描件');
    });

    it('generates proper document ID and timestamps', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUploadCertification(), { wrapper });

      const mockFile = new File(['test'], 'test.pdf', { type: 'application/pdf' });
      const uploadData = {
        type: 'license' as const,
        name: '执业证书',
        file: mockFile
      };

      result.current.mutate(uploadData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.id).toMatch(/^doc-\d+$/);
      expect(result.current.data?.uploadDate).toBeDefined();
      expect(new Date(result.current.data!.uploadDate)).toBeInstanceOf(Date);
    });
  });

  describe('API Error Handling', () => {
    it('handles network errors gracefully', async () => {
      mockAuthClient.updateUser.mockRejectedValue(new Error('Network error'));

      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateProfile(), { wrapper });

      result.current.mutate({ name: 'Test' });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error?.message).toBe('Network error');
    });

    it('handles API response errors', async () => {
      mockAuthClient.updateUser.mockResolvedValue({
        data: null,
        error: { message: 'Validation failed', code: 'INVALID_INPUT' }
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateProfile(), { wrapper });

      result.current.mutate({ name: '' });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error?.message).toBe('Validation failed');
    });
  });

  describe('Loading States', () => {
    it('shows loading state during mutation', async () => {
      // Create a promise that we can control
      let resolvePromise: (value: any) => void;
      const controlledPromise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      mockAuthClient.updateUser.mockReturnValue(controlledPromise);

      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateProfile(), { wrapper });

      result.current.mutate({ name: 'Test' });

      // Should be loading immediately
      expect(result.current.isPending).toBe(true);

      // Resolve the promise
      resolvePromise!({
        data: { id: 'user-123', name: 'Test' },
        error: null
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(result.current.isPending).toBe(false);
      });
    });
  });
});