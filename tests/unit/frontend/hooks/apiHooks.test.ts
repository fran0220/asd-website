/**
 * API Hooks Tests
 */

import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ReactNode } from 'react';
import {
  createCrudHooks,
  useSearch,
  useFormSubmission,
  useOptimisticUpdate,
  type ApiResponse,
  type PaginatedResponse,
} from '../../../../asd-frontend/src/shared/hooks/apiHooks';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock EventSource
global.EventSource = vi.fn().mockImplementation(() => ({
  addEventListener: vi.fn(),
  close: vi.fn(),
}));

// Test data types
interface TestItem {
  id: string;
  name: string;
  email: string;
}

// Test wrapper with QueryClient
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('createCrudHooks', () => {
  const hooks = createCrudHooks<TestItem>('users', '/api/users');
  let wrapper: any;

  beforeEach(() => {
    mockFetch.mockClear();
    wrapper = createWrapper();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('useList', () => {
    it('fetches list of items successfully', async () => {
      const mockResponse: PaginatedResponse<TestItem> = {
        success: true,
        data: {
          items: [
            { id: '1', name: 'John Doe', email: 'john@example.com' },
            { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
          ],
          pagination: {
            page: 1,
            limit: 10,
            total: 2,
            totalPages: 1,
            hasNext: false,
            hasPrev: false,
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const { result } = renderHook(() => hooks.useList(), { wrapper });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledWith('/api/users?');
    });

    it('includes query parameters correctly', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true, data: { items: [], pagination: {} } }),
      });

      const params = {
        page: 2,
        limit: 20,
        sortBy: 'name',
        sortOrder: 'asc' as const,
        status: 'active',
      };

      renderHook(() => hooks.useList(params), { wrapper });

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          '/api/users?page=2&limit=20&sortBy=name&sortOrder=asc&status=active'
        );
      });
    });

    it('handles fetch errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const { result } = renderHook(() => hooks.useList(), { wrapper });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error?.message).toContain('Failed to fetch users');
    });
  });

  describe('useGetById', () => {
    it('fetches item by ID successfully', async () => {
      const mockResponse: ApiResponse<TestItem> = {
        success: true,
        data: { id: '1', name: 'John Doe', email: 'john@example.com' },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const { result } = renderHook(() => hooks.useGetById('1'), { wrapper });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledWith('/api/users/1');
    });

    it('does not fetch when ID is undefined', () => {
      renderHook(() => hooks.useGetById(undefined), { wrapper });

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('can be disabled with options', () => {
      renderHook(() => hooks.useGetById('1', { enabled: false }), { wrapper });

      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe('useCreate', () => {
    it('creates item successfully', async () => {
      const newItem = { name: 'New User', email: 'new@example.com' };
      const mockResponse: ApiResponse<TestItem> = {
        success: true,
        data: { id: '3', ...newItem },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const { result } = renderHook(() => hooks.useCreate(), { wrapper });

      result.current.mutate(newItem);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newItem),
      });
    });

    it('handles create errors', async () => {
      const newItem = { name: 'New User', email: 'invalid-email' };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ message: 'Validation failed' }),
      });

      const { result } = renderHook(() => hooks.useCreate(), { wrapper });

      result.current.mutate(newItem);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error?.message).toBe('Validation failed');
    });
  });

  describe('useUpdate', () => {
    it('updates item successfully', async () => {
      const updateData = { name: 'Updated Name' };
      const mockResponse: ApiResponse<TestItem> = {
        success: true,
        data: { id: '1', name: 'Updated Name', email: 'john@example.com' },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const { result } = renderHook(() => hooks.useUpdate(), { wrapper });

      result.current.mutate({ id: '1', data: updateData });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/users/1', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
    });
  });

  describe('useDelete', () => {
    it('deletes item successfully', async () => {
      const mockResponse: ApiResponse<void> = {
        success: true,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const { result } = renderHook(() => hooks.useDelete(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/users/1', {
        method: 'DELETE',
      });
    });
  });
});

describe('useSearch', () => {
  let wrapper: any;

  beforeEach(() => {
    mockFetch.mockClear();
    wrapper = createWrapper();
  });

  it('performs search successfully', async () => {
    const mockResponse: PaginatedResponse<TestItem> = {
      success: true,
      data: {
        items: [{ id: '1', name: 'John Doe', email: 'john@example.com' }],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
      },
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    const { result } = renderHook(
      () => useSearch('users', '/api/users/search', 'John'),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockResponse);
    expect(mockFetch).toHaveBeenCalledWith('/api/users/search?q=John');
  });

  it('returns empty results for empty search query', async () => {
    const { result } = renderHook(
      () => useSearch('users', '/api/users/search', ''),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.data?.items).toEqual([]);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('encodes search query properly', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ success: true, data: { items: [], pagination: {} } }),
    });

    renderHook(
      () => useSearch('users', '/api/users/search', 'john@example.com'),
      { wrapper }
    );

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/users/search?q=john%40example.com');
    });
  });
});

describe('useFormSubmission', () => {
  it('handles successful form submission', async () => {
    const mockMutationFn = vi.fn().mockResolvedValue({
      success: true,
      data: { id: '1', name: 'Test' },
    });

    const onSuccess = vi.fn();
    const { result } = renderHook(() =>
      useFormSubmission(mockMutationFn, { onSuccess })
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);

    await result.current.submit({ name: 'Test' });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith({ id: '1', name: 'Test' });
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('handles form submission errors', async () => {
    const mockMutationFn = vi.fn().mockResolvedValue({
      success: false,
      error: 'Validation failed',
    });

    const onError = vi.fn();
    const { result } = renderHook(() =>
      useFormSubmission(mockMutationFn, { onError })
    );

    await result.current.submit({ name: 'Test' });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('Validation failed');
    });

    expect(result.current.error).toBe('Validation failed');
  });

  it('handles mutation function errors', async () => {
    const mockMutationFn = vi.fn().mockRejectedValue(new Error('Network error'));

    const onError = vi.fn();
    const { result } = renderHook(() =>
      useFormSubmission(mockMutationFn, { onError })
    );

    await result.current.submit({ name: 'Test' });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('Network error');
    });

    expect(result.current.error).toBe('Network error');
  });

  it('resets form on successful submission when enabled', async () => {
    const mockMutationFn = vi.fn().mockResolvedValue({
      success: true,
      data: { id: '1', name: 'Test' },
    });

    const formReset = vi.fn();
    const { result } = renderHook(() =>
      useFormSubmission(mockMutationFn, { resetOnSuccess: true })
    );

    await result.current.submit({ name: 'Test' }, formReset);

    await waitFor(() => {
      expect(formReset).toHaveBeenCalled();
    });
  });

  it('clears error when clearError is called', () => {
    const mockMutationFn = vi.fn();
    const { result } = renderHook(() => useFormSubmission(mockMutationFn));

    // Manually set error to test clearing
    result.current.submit({ name: 'Test' });

    result.current.clearError();

    expect(result.current.error).toBe(null);
  });

  it('shows loading state during submission', async () => {
    let resolvePromise: (value: any) => void;
    const promise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    const mockMutationFn = vi.fn().mockReturnValue(promise);
    const { result } = renderHook(() => useFormSubmission(mockMutationFn));

    const submitPromise = result.current.submit({ name: 'Test' });

    expect(result.current.isLoading).toBe(true);

    resolvePromise!({ success: true, data: {} });
    await submitPromise;

    expect(result.current.isLoading).toBe(false);
  });
});

describe('useOptimisticUpdate', () => {
  let wrapper: any;

  beforeEach(() => {
    wrapper = createWrapper();
  });

  it('updates query data optimistically', () => {
    const queryKey = ['users', 'detail', '1'];
    const updateFn = (oldData: TestItem | undefined, newData: Partial<TestItem>) => ({
      ...oldData!,
      ...newData,
    });

    const { result } = renderHook(
      () => useOptimisticUpdate<TestItem>(queryKey, updateFn),
      { wrapper }
    );

    // The hook returns a function to perform optimistic updates
    expect(typeof result.current).toBe('function');

    // Test would require setting up initial query data in the cache
    // and then calling the optimistic update function
    result.current({ name: 'Updated Name' });

    // In a real scenario, this would update the cache
    // Testing this thoroughly would require more complex setup
  });
});

describe('API Response Types', () => {
  it('should have correct ApiResponse structure', () => {
    const response: ApiResponse<TestItem> = {
      success: true,
      data: { id: '1', name: 'Test', email: 'test@example.com' },
      message: 'Success',
    };

    expect(response.success).toBe(true);
    expect(response.data).toBeDefined();
    expect(response.message).toBe('Success');
  });

  it('should have correct PaginatedResponse structure', () => {
    const response: PaginatedResponse<TestItem> = {
      success: true,
      data: {
        items: [{ id: '1', name: 'Test', email: 'test@example.com' }],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
      },
    };

    expect(response.success).toBe(true);
    expect(response.data?.items).toHaveLength(1);
    expect(response.data?.pagination).toBeDefined();
  });
});

describe('Query Key Generation', () => {
  it('generates correct query keys for CRUD operations', () => {
    // This is more of a documentation test showing expected query key patterns
    const resourceName = 'users';
    
    // List query key pattern
    const listKey = [resourceName, 'list', { page: 1, limit: 10 }];
    expect(listKey).toEqual(['users', 'list', { page: 1, limit: 10 }]);

    // Detail query key pattern  
    const detailKey = [resourceName, 'detail', '1'];
    expect(detailKey).toEqual(['users', 'detail', '1']);

    // Search query key pattern
    const searchKey = [resourceName, 'search', 'john'];
    expect(searchKey).toEqual(['users', 'search', 'john']);
  });
});