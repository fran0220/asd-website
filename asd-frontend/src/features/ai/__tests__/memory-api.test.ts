import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import {
  useUserMemories,
  useMemoryInsights,
  useUserPreferences,
  useUpdateMemory,
  useDeleteMemory,
  useMemoryPrivacySettings,
  useTriggerMemoryUpdate
} from '../memory-api';
import type { UserMemory } from '../types';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  return Wrapper;
};

describe('Memory API Hooks', () => {
  describe('useUserMemories', () => {
    it('fetches user memories without category filter', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUserMemories(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(Array.isArray(result.current.data)).toBe(true);
      expect(result.current.data?.length).toBeGreaterThan(0);
    });

    it('fetches user memories with category filter', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUserMemories('matching'), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(Array.isArray(result.current.data)).toBe(true);
      // All memories should be from the matching category
      result.current.data?.forEach(memory => {
        expect(memory.category).toBe('matching');
      });
    });
  });

  describe('useMemoryInsights', () => {
    it('fetches memory insights successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useMemoryInsights(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(Array.isArray(result.current.data)).toBe(true);
      expect(result.current.data?.length).toBeGreaterThan(0);
      
      // Check insight structure
      const insight = result.current.data?.[0];
      expect(insight).toHaveProperty('id');
      expect(insight).toHaveProperty('type');
      expect(insight).toHaveProperty('title');
      expect(insight).toHaveProperty('description');
      expect(insight).toHaveProperty('confidence');
    });
  });

  describe('useUserPreferences', () => {
    it('fetches user preferences successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUserPreferences(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data).toHaveProperty('matching');
      expect(result.current.data).toHaveProperty('collaboration');
      expect(result.current.data).toHaveProperty('ai');
    });
  });

  describe('useMemoryPrivacySettings', () => {
    it('fetches privacy settings successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useMemoryPrivacySettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.privacySettings).toBeDefined();
      expect(result.current.privacySettings).toHaveProperty('allowMemoryStorage');
      expect(result.current.privacySettings).toHaveProperty('allowPersonalization');
      expect(result.current.privacySettings).toHaveProperty('allowCrossFunctionSharing');
      expect(result.current.privacySettings).toHaveProperty('memoryRetentionDays');
    });

    it('provides update settings mutation', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useMemoryPrivacySettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.updateSettings).toBeDefined();
      expect(typeof result.current.updateSettings.mutate).toBe('function');
    });
  });

  describe('useUpdateMemory', () => {
    it('provides update memory mutation', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateMemory(), { wrapper });

      expect(result.current.mutate).toBeDefined();
      expect(typeof result.current.mutate).toBe('function');
    });

    it('handles memory update correctly', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateMemory(), { wrapper });

      const memoryUpdate = {
        id: 'mem-1',
        content: 'Updated memory content',
        isUserVisible: false
      };

      result.current.mutate(memoryUpdate);

      await waitFor(() => {
        expect(result.current.isPending).toBe(false);
      });

      // The mutation should complete without error
      expect(result.current.error).toBe(null);
    });
  });

  describe('useDeleteMemory', () => {
    it('provides delete memory mutation', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useDeleteMemory(), { wrapper });

      expect(result.current.mutate).toBeDefined();
      expect(typeof result.current.mutate).toBe('function');
    });

    it('handles memory deletion correctly', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useDeleteMemory(), { wrapper });

      result.current.mutate('mem-1');

      await waitFor(() => {
        expect(result.current.isPending).toBe(false);
      });

      // The mutation should complete without error
      expect(result.current.error).toBe(null);
    });
  });

  describe('useTriggerMemoryUpdate', () => {
    it('provides trigger memory update mutation', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useTriggerMemoryUpdate(), { wrapper });

      expect(result.current.mutate).toBeDefined();
      expect(typeof result.current.mutate).toBe('function');
    });

    it('handles memory trigger correctly', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useTriggerMemoryUpdate(), { wrapper });

      const trigger = {
        eventType: 'successful_match',
        context: { expertId: 'expert-123', rating: 5 }
      };

      result.current.mutate(trigger);

      await waitFor(() => {
        expect(result.current.isPending).toBe(false);
      });

      // The mutation should complete without error
      expect(result.current.error).toBe(null);
    });
  });

  describe('Data Structure Validation', () => {
    it('returns correctly structured memory data', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUserMemories(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const memory = result.current.data?.[0];
      expect(memory).toHaveProperty('id');
      expect(memory).toHaveProperty('userId');
      expect(memory).toHaveProperty('memoryType');
      expect(memory).toHaveProperty('category');
      expect(memory).toHaveProperty('content');
      expect(memory).toHaveProperty('metadata');
      expect(memory).toHaveProperty('isActive');
      expect(memory).toHaveProperty('isUserVisible');
      expect(memory).toHaveProperty('isUserEditable');
      expect(memory).toHaveProperty('createdAt');
      expect(memory).toHaveProperty('updatedAt');

      // Check metadata structure
      expect(memory?.metadata).toHaveProperty('importance');
      expect(memory?.metadata).toHaveProperty('confidence');
      expect(memory?.metadata).toHaveProperty('lastUpdated');
      expect(memory?.metadata).toHaveProperty('triggerEvents');
      expect(memory?.metadata).toHaveProperty('relatedEntities');

      // Validate data types
      expect(typeof memory?.id).toBe('string');
      expect(typeof memory?.content).toBe('string');
      expect(typeof memory?.isActive).toBe('boolean');
      expect(typeof memory?.metadata.importance).toBe('number');
      expect(typeof memory?.metadata.confidence).toBe('number');
      expect(Array.isArray(memory?.metadata.triggerEvents)).toBe(true);
      expect(Array.isArray(memory?.metadata.relatedEntities)).toBe(true);
    });

    it('returns correctly structured insight data', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useMemoryInsights(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const insight = result.current.data?.[0];
      expect(insight).toHaveProperty('id');
      expect(insight).toHaveProperty('type');
      expect(insight).toHaveProperty('title');
      expect(insight).toHaveProperty('description');
      expect(insight).toHaveProperty('confidence');
      expect(insight).toHaveProperty('supportingMemories');
      expect(insight).toHaveProperty('insights');
      expect(insight).toHaveProperty('recommendations');
      expect(insight).toHaveProperty('createdAt');

      expect(typeof insight?.confidence).toBe('number');
      expect(insight?.confidence).toBeGreaterThanOrEqual(0);
      expect(insight?.confidence).toBeLessThanOrEqual(1);
      expect(Array.isArray(insight?.supportingMemories)).toBe(true);
      expect(Array.isArray(insight?.insights)).toBe(true);
      expect(Array.isArray(insight?.recommendations)).toBe(true);
    });
  });
});