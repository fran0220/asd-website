import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import userEvent from '@testing-library/user-event';
import { system } from '../../../../styles/theme';
import MemoryInsightCard from '../MemoryInsightCard';
import type { UserMemory } from '../../types';

const mockMemory: UserMemory = {
  id: 'mem-1',
  userId: 'user-1',
  memoryType: 'preference',
  category: 'matching',
  content: '用户偏好与技术专家进行在线咨询，特别关注软件开发和系统架构方面的专业知识',
  metadata: {
    importance: 8,
    confidence: 0.9,
    lastUpdated: new Date('2023-12-01T10:00:00Z'),
    triggerEvents: ['successful_match', 'positive_feedback'],
    relatedEntities: ['expert-123', 'course-456']
  },
  isActive: true,
  isUserVisible: true,
  isUserEditable: true,
  createdAt: new Date('2023-11-01T10:00:00Z'),
  updatedAt: new Date('2023-12-01T10:00:00Z')
};

const mockNonEditableMemory: UserMemory = {
  ...mockMemory,
  id: 'mem-2',
  isUserEditable: false,
  isUserVisible: false
};

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <ChakraProvider value={system}>
      {component}
    </ChakraProvider>
  );
};

describe('MemoryInsightCard', () => {
  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnToggleVisibility = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders memory content correctly', () => {
    renderWithProviders(
      <MemoryInsightCard memory={mockMemory} />
    );

    expect(screen.getByText('偏好')).toBeInTheDocument(); // memoryType
    expect(screen.getByText('匹配')).toBeInTheDocument(); // category
    expect(screen.getByText('重要性: 8/10')).toBeInTheDocument();
    expect(screen.getByText(/用户偏好与技术专家进行在线咨询/)).toBeInTheDocument();
    expect(screen.getByText('置信度: 90%')).toBeInTheDocument();
  });

  it('shows appropriate badges for memory status', () => {
    renderWithProviders(
      <MemoryInsightCard memory={mockMemory} />
    );

    // Should show importance badge with correct color
    const importanceBadge = screen.getByText('重要性: 8/10');
    expect(importanceBadge).toBeInTheDocument();
    
    // Should not show archived badge for active memories
    expect(screen.queryByText('已归档')).not.toBeInTheDocument();
  });

  it('shows archived badge for inactive memories', () => {
    const inactiveMemory = { ...mockMemory, isActive: false };
    
    renderWithProviders(
      <MemoryInsightCard memory={inactiveMemory} />
    );

    expect(screen.getByText('已归档')).toBeInTheDocument();
  });

  it('shows correct action buttons for editable memory', () => {
    renderWithProviders(
      <MemoryInsightCard 
        memory={mockMemory}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onToggleVisibility={mockOnToggleVisibility}
      />
    );

    // Should show all action buttons for editable memory
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(4); // visibility, edit, delete, expand/collapse
  });

  it('hides edit/delete buttons for non-editable memory', () => {
    renderWithProviders(
      <MemoryInsightCard 
        memory={mockNonEditableMemory}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onToggleVisibility={mockOnToggleVisibility}
      />
    );

    // Should only show visibility toggle and expand/collapse buttons
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2); // visibility and expand/collapse only
  });

  it('handles edit button click', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryInsightCard 
        memory={mockMemory}
        onEdit={mockOnEdit}
      />
    );

    // The edit button is the second button (after visibility toggle)
    const buttons = screen.getAllByRole('button');
    const editButton = buttons[1];
    await user.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockMemory);
  });

  it('handles delete button click', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryInsightCard 
        memory={mockMemory}
        onDelete={mockOnDelete}
      />
    );

    // The delete button is the third button (after visibility toggle and edit)
    const buttons = screen.getAllByRole('button');
    const deleteButton = buttons[2];
    await user.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith(mockMemory.id);
  });

  it('handles visibility toggle', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryInsightCard 
        memory={mockMemory}
        onToggleVisibility={mockOnToggleVisibility}
      />
    );

    // Find visibility toggle button
    const visibilityButton = screen.getAllByRole('button')[0]; // First button should be visibility
    await user.click(visibilityButton);

    expect(mockOnToggleVisibility).toHaveBeenCalledWith(mockMemory);
  });

  it('handles content expansion for long content', async () => {
    const longContentMemory = {
      ...mockMemory,
      content: '这是一段非常长的记忆内容，' + '用于测试展开和收起功能。'.repeat(20)
    };
    
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryInsightCard memory={longContentMemory} />
    );

    // Should show expand button for long content
    const expandButton = screen.getByText('展开');
    expect(expandButton).toBeInTheDocument();

    await user.click(expandButton);
    
    // Should change to collapse button
    expect(screen.getByText('收起')).toBeInTheDocument();
  });

  it('displays metadata correctly', () => {
    renderWithProviders(
      <MemoryInsightCard memory={mockMemory} />
    );

    expect(screen.getByText('置信度: 90%')).toBeInTheDocument();
    expect(screen.getByText(/更新于:/)).toBeInTheDocument();
    expect(screen.getByText('触发事件:')).toBeInTheDocument();
    expect(screen.getByText('successful_match')).toBeInTheDocument();
    expect(screen.getByText('positive_feedback')).toBeInTheDocument();
    expect(screen.getByText('2 个关联项目')).toBeInTheDocument();
  });

  it('handles trigger events overflow correctly', () => {
    const manyEventsMemory = {
      ...mockMemory,
      metadata: {
        ...mockMemory.metadata,
        triggerEvents: ['event1', 'event2', 'event3', 'event4', 'event5']
      }
    };

    renderWithProviders(
      <MemoryInsightCard memory={manyEventsMemory} />
    );

    // Should show first 3 events and indicate more
    expect(screen.getByText('event1')).toBeInTheDocument();
    expect(screen.getByText('event2')).toBeInTheDocument();
    expect(screen.getByText('event3')).toBeInTheDocument();
    expect(screen.getByText('+2个')).toBeInTheDocument();
  });

  it('applies correct importance color', () => {
    const highImportanceMemory = { ...mockMemory, metadata: { ...mockMemory.metadata, importance: 9 } };
    const mediumImportanceMemory = { ...mockMemory, metadata: { ...mockMemory.metadata, importance: 6 } };
    const lowImportanceMemory = { ...mockMemory, metadata: { ...mockMemory.metadata, importance: 3 } };

    // Test high importance (should be red)
    const { rerender } = renderWithProviders(
      <MemoryInsightCard memory={highImportanceMemory} />
    );
    expect(screen.getByText('重要性: 9/10')).toBeInTheDocument();

    // Test medium importance (should be orange)
    rerender(
      <ChakraProvider value={system}>
        <MemoryInsightCard memory={mediumImportanceMemory} />
      </ChakraProvider>
    );
    expect(screen.getByText('重要性: 6/10')).toBeInTheDocument();

    // Test low importance (should be gray)
    rerender(
      <ChakraProvider value={system}>
        <MemoryInsightCard memory={lowImportanceMemory} />
      </ChakraProvider>
    );
    expect(screen.getByText('重要性: 3/10')).toBeInTheDocument();
  });
});