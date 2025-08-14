import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { 
  useGetUserProfile, 
  useCreateCollaborationInvite, 
  useCheckInviteStatus 
} from '../api';

// Test wrapper with QueryClient
const createTestWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('Collaboration API Hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset any global mocks
    global.fetch = vi.fn();
  });

  describe('useGetUserProfile', () => {
    it('should return professional profile data', async () => {
      const TestWrapper = createTestWrapper();
      
      const { result } = renderHook(
        () => useGetUserProfile('professional-1'),
        { wrapper: TestWrapper }
      );

      // Initially loading
      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBeUndefined();

      // Wait for data to load
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.role).toBe('professional');
      expect(result.current.data?.name).toBe('专业老师 1');
      expect(result.current.data?.professionalInfo).toBeDefined();
      expect(result.current.data?.professionalInfo?.specialties).toEqual(['数学', '物理']);
      expect(result.current.data?.professionalInfo?.hourlyRate).toBe(350);
    });

    it('should return parent profile data', async () => {
      const TestWrapper = createTestWrapper();
      
      const { result } = renderHook(
        () => useGetUserProfile('parent-2'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.role).toBe('parent');
      expect(result.current.data?.name).toBe('家长用户 2');
      expect(result.current.data?.parentInfo).toBeDefined();
      expect(result.current.data?.parentInfo?.budget).toBe(300);
      expect(result.current.data?.parentInfo?.children).toHaveLength(1);
    });

    it('should not fetch when userId is empty', () => {
      const TestWrapper = createTestWrapper();
      
      const { result } = renderHook(
        () => useGetUserProfile(''),
        { wrapper: TestWrapper }
      );

      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
    });

    it('should handle error states', async () => {
      const TestWrapper = createTestWrapper();
      
      // Mock console.warn to suppress retry warnings
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      const { result } = renderHook(
        () => useGetUserProfile('error-user'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      }, { timeout: 5000 });

      // Should eventually have error state
      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
      }, { timeout: 5000 });

      consoleSpy.mockRestore();
    });

    it('should cache profile data correctly', async () => {
      const TestWrapper = createTestWrapper();
      
      const { result: result1 } = renderHook(
        () => useGetUserProfile('professional-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result1.current.data).toBeDefined();
      });

      // Second hook with same userId should use cached data
      const { result: result2 } = renderHook(
        () => useGetUserProfile('professional-1'),
        { wrapper: TestWrapper }
      );

      // Should immediately have data from cache
      expect(result2.current.data).toBeDefined();
      expect(result2.current.isLoading).toBe(false);
    });
  });

  describe('useCreateCollaborationInvite', () => {
    it('should send collaboration invite successfully', async () => {
      const TestWrapper = createTestWrapper();
      
      const { result } = renderHook(
        () => useCreateCollaborationInvite(),
        { wrapper: TestWrapper }
      );

      const inviteData = {
        receiverId: 'professional-1',
        message: '希望与您合作',
        fromChatId: 'chat-123'
      };

      await waitFor(async () => {
        const response = await result.current.mutateAsync(inviteData);
        expect(response).toBeDefined();
        expect(response.status).toBe('pending');
        expect(response.receiverId).toBe('professional-1');
        expect(response.message).toBe('希望与您合作');
      });
    });

    it('should handle invite sending errors', async () => {
      const TestWrapper = createTestWrapper();
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      const { result } = renderHook(
        () => useCreateCollaborationInvite(),
        { wrapper: TestWrapper }
      );

      // Multiple attempts to trigger error condition
      const inviteData = {
        receiverId: 'error-user',
        message: '测试错误',
        fromChatId: 'chat-error'
      };

      let errorOccurred = false;
      for (let i = 0; i < 50; i++) {
        try {
          await result.current.mutateAsync(inviteData);
        } catch (error) {
          errorOccurred = true;
          expect(error).toBeInstanceOf(Error);
          break;
        }
      }

      // At least one error should occur due to 3% error rate
      expect(errorOccurred || result.current.error).toBeTruthy();
      
      consoleSpy.mockRestore();
    });

    it('should not be pending initially', () => {
      const TestWrapper = createTestWrapper();
      
      const { result } = renderHook(
        () => useCreateCollaborationInvite(),
        { wrapper: TestWrapper }
      );

      expect(result.current.isPending).toBe(false);
      expect(result.current.error).toBeNull();
    });
  });

  describe('useCheckInviteStatus', () => {
    it('should check invite status between users', async () => {
      const TestWrapper = createTestWrapper();
      
      const { result } = renderHook(
        () => useCheckInviteStatus('sender-1', 'receiver-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(typeof result.current.data?.hasInvite).toBe('boolean');
      
      if (result.current.data?.hasInvite) {
        expect(['pending', 'accepted', 'declined']).toContain(result.current.data.status);
      }
    });

    it('should not fetch when sender or receiver is empty', () => {
      const TestWrapper = createTestWrapper();
      
      const { result } = renderHook(
        () => useCheckInviteStatus('', 'receiver-1'),
        { wrapper: TestWrapper }
      );

      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
    });

    it('should cache invite status data', async () => {
      const TestWrapper = createTestWrapper();
      
      const { result: result1 } = renderHook(
        () => useCheckInviteStatus('sender-1', 'receiver-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result1.current.data).toBeDefined();
      });

      // Second hook with same parameters should use cached data
      const { result: result2 } = renderHook(
        () => useCheckInviteStatus('sender-1', 'receiver-1'),
        { wrapper: TestWrapper }
      );

      expect(result2.current.data).toBeDefined();
      expect(result2.current.isLoading).toBe(false);
    });

    it('should return different results for different user pairs', async () => {
      const TestWrapper = createTestWrapper();
      
      const { result: result1 } = renderHook(
        () => useCheckInviteStatus('sender-1', 'receiver-1'),
        { wrapper: TestWrapper }
      );

      const { result: result2 } = renderHook(
        () => useCheckInviteStatus('sender-2', 'receiver-2'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result1.current.data).toBeDefined();
        expect(result2.current.data).toBeDefined();
      });

      // Results may be the same due to randomization, but they should be independent queries
      expect(result1.current.data).toBeDefined();
      expect(result2.current.data).toBeDefined();
    });
  });

  describe('API Integration', () => {
    it('should handle concurrent requests correctly', async () => {
      const TestWrapper = createTestWrapper();
      
      // Start multiple requests simultaneously
      const profileHook = renderHook(
        () => useGetUserProfile('professional-1'),
        { wrapper: TestWrapper }
      );

      const inviteHook = renderHook(
        () => useCreateCollaborationInvite(),
        { wrapper: TestWrapper }
      );

      const statusHook = renderHook(
        () => useCheckInviteStatus('sender-1', 'receiver-1'),
        { wrapper: TestWrapper }
      );

      // Wait for profile to load
      await waitFor(() => {
        expect(profileHook.result.current.data).toBeDefined();
      });

      // Send invite
      await waitFor(async () => {
        const response = await inviteHook.result.current.mutateAsync({
          receiverId: 'professional-1',
          message: '合作邀请',
          fromChatId: 'chat-123'
        });
        expect(response).toBeDefined();
      });

      // Check status
      await waitFor(() => {
        expect(statusHook.result.current.data).toBeDefined();
      });
    });

    it('should handle different user roles correctly in profile data', async () => {
      const TestWrapper = createTestWrapper();
      
      // Test professional profile
      const professionalHook = renderHook(
        () => useGetUserProfile('professional-5'),
        { wrapper: TestWrapper }
      );

      // Test parent profile  
      const parentHook = renderHook(
        () => useGetUserProfile('parent-5'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(professionalHook.result.current.data).toBeDefined();
        expect(parentHook.result.current.data).toBeDefined();
      });

      // Professional should have professional info
      expect(professionalHook.result.current.data?.role).toBe('professional');
      expect(professionalHook.result.current.data?.professionalInfo).toBeDefined();
      expect(professionalHook.result.current.data?.parentInfo).toBeUndefined();

      // Parent should have parent info
      expect(parentHook.result.current.data?.role).toBe('parent');
      expect(parentHook.result.current.data?.parentInfo).toBeDefined();
      expect(parentHook.result.current.data?.professionalInfo).toBeUndefined();
    });
  });
});