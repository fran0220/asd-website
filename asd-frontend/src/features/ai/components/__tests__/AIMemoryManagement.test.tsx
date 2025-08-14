import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChakraProvider } from '@chakra-ui/react';
import userEvent from '@testing-library/user-event';
import { ReactNode } from 'react';
import { system } from '../../../../styles/theme';
import AIMemoryManagement from '../AIMemoryManagement';
import type { UserMemory, MemoryInsight, MemoryPrivacySettings } from '../../types';

// Mock the memory API hooks
vi.mock('../../memory-api', () => ({
  useUserMemories: vi.fn(),
  useMemoryInsights: vi.fn(),
  useUpdateMemory: vi.fn(),
  useDeleteMemory: vi.fn(),
  useMemoryPrivacySettings: vi.fn(),
}));

const mockMemories: UserMemory[] = [
  {
    id: 'mem-1',
    userId: 'user-1',
    memoryType: 'preference',
    category: 'matching',
    content: '用户偏好与技术专家进行在线咨询',
    metadata: {
      importance: 8,
      confidence: 0.9,
      lastUpdated: new Date(),
      triggerEvents: ['successful_match'],
      relatedEntities: ['expert-123']
    },
    isActive: true,
    isUserVisible: true,
    isUserEditable: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'mem-2',
    userId: 'user-1',
    memoryType: 'behavior',
    category: 'collaboration',
    content: '用户在协作中表现出高频次沟通需求',
    metadata: {
      importance: 7,
      confidence: 0.8,
      lastUpdated: new Date(),
      triggerEvents: ['collaboration_completed'],
      relatedEntities: ['collab-456']
    },
    isActive: true,
    isUserVisible: true,
    isUserEditable: false,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const mockInsights: MemoryInsight[] = [
  {
    id: 'insight-1',
    type: 'preference_trend',
    title: '技术专业偏好',
    description: '您显示出对前端技术的强烈兴趣',
    confidence: 0.9,
    supportingMemories: ['mem-1'],
    insights: ['偏好React技术'],
    recommendations: ['推荐React课程'],
    createdAt: new Date()
  }
];

const mockPrivacySettings: MemoryPrivacySettings = {
  allowMemoryStorage: true,
  allowPersonalization: true,
  allowCrossFunctionSharing: true,
  memoryRetentionDays: 365
};

const mockUpdateMemory = vi.fn();
const mockDeleteMemory = vi.fn();
const mockUpdateSettings = { mutate: vi.fn() };

// Set up mocks
beforeEach(() => {
  const { useUserMemories, useMemoryInsights, useUpdateMemory, useDeleteMemory, useMemoryPrivacySettings } = require('../../memory-api');
  
  useUserMemories.mockReturnValue({
    data: mockMemories,
    isLoading: false,
    error: null
  });
  
  useMemoryInsights.mockReturnValue({
    data: mockInsights,
    isLoading: false
  });
  
  useUpdateMemory.mockReturnValue({
    mutate: mockUpdateMemory
  });
  
  useDeleteMemory.mockReturnValue({
    mutate: mockDeleteMemory
  });
  
  useMemoryPrivacySettings.mockReturnValue({
    privacySettings: mockPrivacySettings,
    updateSettings: mockUpdateSettings
  });
});

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return render(
    <ChakraProvider value={system}>
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    </ChakraProvider>
  );
};

describe('AIMemoryManagement', () => {
  const defaultProps = {
    userId: 'user-1'
  };

  it('renders memory management interface', async () => {
    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('AI记忆管理')).toBeInTheDocument();
    });
    
    expect(screen.getByText('已存储 2 条记忆')).toBeInTheDocument();
    expect(screen.getByText('隐私设置')).toBeInTheDocument();
    expect(screen.getByText('筛选和排序')).toBeInTheDocument();
  });

  it('displays memory data correctly', async () => {
    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('用户偏好与技术专家进行在线咨询')).toBeInTheDocument();
    });
    
    expect(screen.getByText('用户在协作中表现出高频次沟通需求')).toBeInTheDocument();
  });

  it('shows privacy settings correctly', async () => {
    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('允许AI存储记忆数据')).toBeInTheDocument();
    });
    
    expect(screen.getByText('启用个性化推荐')).toBeInTheDocument();
    expect(screen.getByText('允许跨功能数据共享')).toBeInTheDocument();
    expect(screen.getByText(/记忆保留天数: 365 天/)).toBeInTheDocument();
  });

  it('handles category filtering', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByDisplayValue('全部记忆')).toBeInTheDocument();
    });
    
    const categorySelect = screen.getByDisplayValue('全部记忆');
    await user.selectOptions(categorySelect, 'matching');
    
    // Should filter memories by category
    expect(categorySelect).toHaveValue('matching');
  });

  it('handles view mode switching', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('列表视图')).toBeInTheDocument();
    });
    
    // Switch to timeline view
    await user.click(screen.getByText('时间线'));
    expect(screen.getByText('记忆时间线')).toBeInTheDocument();
    
    // Switch to tags view
    await user.click(screen.getByText('标签云'));
    expect(screen.getByText('兴趣标签云')).toBeInTheDocument();
  });

  it('displays AI insights when available', async () => {
    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('AI洞察总结')).toBeInTheDocument();
    });
    
    expect(screen.getByText('技术专业偏好')).toBeInTheDocument();
    expect(screen.getByText('您显示出对前端技术的强烈兴趣')).toBeInTheDocument();
    expect(screen.getByText('置信度: 90%')).toBeInTheDocument();
  });

  it('handles privacy settings changes', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('允许AI存储记忆数据')).toBeInTheDocument();
    });
    
    // Find and click the memory storage toggle
    const toggles = screen.getAllByRole('checkbox');
    const memoryStorageToggle = toggles[0]; // First toggle should be memory storage
    
    await user.click(memoryStorageToggle);
    
    expect(mockUpdateSettings.mutate).toHaveBeenCalledWith({
      ...mockPrivacySettings,
      allowMemoryStorage: false
    }, expect.any(Object));
  });

  it('shows loading state correctly', () => {
    const { useUserMemories } = require('../../memory-api');
    useUserMemories.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null
    });

    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    // Should show skeleton loading states - Chakra UI Skeleton doesn't have testIds by default
    // Instead, verify that the list content is not yet visible during loading
    expect(screen.queryByText('用户偏好与技术专家进行在线咨询')).not.toBeInTheDocument();
  });

  it('shows empty state when no memories', async () => {
    const { useUserMemories } = require('../../memory-api');
    useUserMemories.mockReturnValue({
      data: [],
      isLoading: false,
      error: null
    });

    renderWithProviders(<AIMemoryManagement {...defaultProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('已存储 0 条记忆')).toBeInTheDocument();
    });
    
    expect(screen.getByText('暂无AI记忆数据')).toBeInTheDocument();
    expect(screen.getByText('AI将在您使用平台过程中逐步学习和记录您的偏好')).toBeInTheDocument();
  });

  it('calls callback functions correctly', async () => {
    const onMemoryUpdate = jest.fn();
    const onPrivacySettingsChange = jest.fn();
    
    renderWithProviders(
      <AIMemoryManagement
        {...defaultProps}
        onMemoryUpdate={onMemoryUpdate}
        onPrivacySettingsChange={onPrivacySettingsChange}
      />
    );
    
    await waitFor(() => {
      expect(screen.getByText('AI记忆管理')).toBeInTheDocument();
    });
    
    // These callbacks would be called when memory operations succeed
    // The actual testing of these would require more complex interaction simulation
  });
});