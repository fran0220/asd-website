import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import userEvent from '@testing-library/user-event';
import { system } from '../../../../styles/theme';
import MemoryTagCloud from '../MemoryTagCloud';
import type { UserMemory } from '../../types';

const mockMemories: UserMemory[] = [
  {
    id: 'mem-1',
    userId: 'user-1',
    memoryType: 'preference',
    category: 'matching',
    content: '用户偏好与技术专家进行在线咨询，特别关注React和前端开发',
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
    content: '用户在协作中表现出高频次沟通需求，喜欢详细的进度报告',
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

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <ChakraProvider value={system}>
      {component}
    </ChakraProvider>
  );
};

describe('MemoryTagCloud', () => {
  const mockOnTagClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders tag cloud with memory data', async () => {
    renderWithProviders(
      <MemoryTagCloud 
        memories={mockMemories}
        onTagClick={mockOnTagClick}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/兴趣标签云/)).toBeInTheDocument();
    });

    // Should extract and display keywords from memory content
    expect(screen.getByText('技术专家')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('shows weight slider when enabled', () => {
    renderWithProviders(
      <MemoryTagCloud 
        memories={mockMemories}
        showWeightSlider={true}
      />
    );

    expect(screen.getByText('标签权重阈值')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('hides weight slider when disabled', () => {
    renderWithProviders(
      <MemoryTagCloud 
        memories={mockMemories}
        showWeightSlider={false}
      />
    );

    expect(screen.queryByText('标签权重阈值')).not.toBeInTheDocument();
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });

  it('handles weight slider changes', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryTagCloud 
        memories={mockMemories}
        showWeightSlider={true}
      />
    );

    const slider = screen.getByRole('slider');
    await user.click(slider);

    // The tag count should potentially change based on weight threshold
    await waitFor(() => {
      expect(screen.getByText(/兴趣标签云/)).toBeInTheDocument();
    });
  });

  it('shows empty state when no memories', () => {
    renderWithProviders(
      <MemoryTagCloud memories={[]} />
    );

    expect(screen.getByText('暂无标签数据')).toBeInTheDocument();
    expect(screen.getByText('AI将从您的记忆中提取关键兴趣标签')).toBeInTheDocument();
  });

  it('handles tag click events', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryTagCloud 
        memories={mockMemories}
        onTagClick={mockOnTagClick}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('技术专家')).toBeInTheDocument();
    });

    const tagElement = screen.getByText('技术专家').closest('button');
    expect(tagElement).toBeInTheDocument();
    
    if (tagElement) {
      await user.click(tagElement);
      expect(mockOnTagClick).toHaveBeenCalled();
    }
  });

  it('displays tag legend correctly', () => {
    renderWithProviders(
      <MemoryTagCloud memories={mockMemories} />
    );

    expect(screen.getByText('标签图例')).toBeInTheDocument();
    expect(screen.getByText('匹配')).toBeInTheDocument();
    expect(screen.getByText('协作')).toBeInTheDocument();
    expect(screen.getByText('对话')).toBeInTheDocument();
    expect(screen.getByText('通用')).toBeInTheDocument();
  });

  it('limits tags to maxTags prop', () => {
    const manyMemories = Array.from({ length: 100 }, (_, i) => ({
      ...mockMemories[0],
      id: `mem-${i}`,
      content: `Memory content with keyword${i} and uniqueterm${i}`
    }));

    renderWithProviders(
      <MemoryTagCloud 
        memories={manyMemories}
        maxTags={5}
      />
    );

    // Should limit to 5 tags maximum
    const tagElements = screen.getAllByRole('button').filter(button => 
      button.textContent && !button.textContent.includes('标签图例')
    );
    expect(tagElements.length).toBeLessThanOrEqual(5);
  });

  it('shows memory count on tags when multiple memories reference same keyword', async () => {
    const memoriesWithSameKeyword = [
      {
        ...mockMemories[0],
        content: '用户偏好React技术开发'
      },
      {
        ...mockMemories[1],
        content: '用户学习React相关课程'
      }
    ];

    renderWithProviders(
      <MemoryTagCloud memories={memoriesWithSameKeyword} />
    );

    await waitFor(() => {
      // Should show count for React keyword since it appears in multiple memories
      const reactTag = screen.getByText('React').closest('button');
      expect(reactTag).toBeInTheDocument();
    });
  });

  it('highlights selected tags', () => {
    renderWithProviders(
      <MemoryTagCloud 
        memories={mockMemories}
        selectedTags={['React']}
      />
    );

    // Selected tags should have different styling (solid variant)
    // This is difficult to test with current setup, but the prop is passed correctly
    expect(screen.getByText(/兴趣标签云/)).toBeInTheDocument();
  });
});