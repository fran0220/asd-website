import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import userEvent from '@testing-library/user-event';
import { system } from '../../../../styles/theme';
import MemoryTimelineView from '../MemoryTimelineView';
import type { UserMemory } from '../../types';
import { addDays, subDays } from 'date-fns';

const createMockMemory = (id: string, updatedAt: Date, category: 'matching' | 'collaboration' | 'chat' | 'general' = 'matching'): UserMemory => ({
  id,
  userId: 'user-1',
  memoryType: 'preference',
  category,
  content: `Memory content for ${id}`,
  metadata: {
    importance: 8,
    confidence: 0.9,
    lastUpdated: updatedAt,
    triggerEvents: ['test_event'],
    relatedEntities: []
  },
  isActive: true,
  isUserVisible: true,
  isUserEditable: true,
  createdAt: subDays(updatedAt, 1),
  updatedAt
});

const mockMemories: UserMemory[] = [
  createMockMemory('mem-1', new Date(), 'matching'),
  createMockMemory('mem-2', subDays(new Date(), 1), 'collaboration'),
  createMockMemory('mem-3', subDays(new Date(), 2), 'chat')
];

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <ChakraProvider value={system}>
      {component}
    </ChakraProvider>
  );
};

describe('MemoryTimelineView', () => {
  const mockOnMemoryClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders timeline with grouped memories by default', () => {
    renderWithProviders(
      <MemoryTimelineView 
        memories={mockMemories}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    expect(screen.getByText('记忆时间线')).toBeInTheDocument();
    expect(screen.getByText(/最近 \d+ 天/)).toBeInTheDocument();
    
    // Should show memory content
    expect(screen.getByText('Memory content for mem-1')).toBeInTheDocument();
    expect(screen.getByText('Memory content for mem-2')).toBeInTheDocument();
    expect(screen.getByText('Memory content for mem-3')).toBeInTheDocument();
  });

  it('renders timeline without grouping when groupByDay is false', () => {
    renderWithProviders(
      <MemoryTimelineView 
        memories={mockMemories}
        groupByDay={false}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    expect(screen.getByText('记忆时间线')).toBeInTheDocument();
    expect(screen.getByText(/最近 \d+ 条记忆/)).toBeInTheDocument();
  });

  it('shows empty state when no memories', () => {
    renderWithProviders(
      <MemoryTimelineView 
        memories={[]}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    expect(screen.getByText('暂无记忆时间线')).toBeInTheDocument();
    expect(screen.getByText('AI记忆将随着您的使用逐步积累')).toBeInTheDocument();
  });

  it('handles memory click events', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryTimelineView 
        memories={mockMemories}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    const memoryCard = screen.getByText('Memory content for mem-1').closest('div');
    expect(memoryCard).toBeInTheDocument();
    
    if (memoryCard) {
      await user.click(memoryCard);
      expect(mockOnMemoryClick).toHaveBeenCalledWith(mockMemories[0]);
    }
  });

  it('displays memory metadata correctly', () => {
    renderWithProviders(
      <MemoryTimelineView 
        memories={mockMemories}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    // Should show importance and confidence badges
    expect(screen.getByText('重要性: 8/10')).toBeInTheDocument();
    expect(screen.getByText('置信度: 90%')).toBeInTheDocument();
  });

  it('shows trigger events when available', () => {
    const memoriesWithTriggers = [
      {
        ...mockMemories[0],
        metadata: {
          ...mockMemories[0].metadata,
          triggerEvents: ['successful_match', 'positive_feedback']
        }
      }
    ];

    renderWithProviders(
      <MemoryTimelineView 
        memories={memoriesWithTriggers}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    expect(screen.getByText(/触发: successful_match/)).toBeInTheDocument();
  });

  it('limits timeline to maxDays when provided', () => {
    // Create memories for many days
    const manyDayMemories = Array.from({ length: 10 }, (_, i) => 
      createMockMemory(`mem-${i}`, subDays(new Date(), i))
    );

    renderWithProviders(
      <MemoryTimelineView 
        memories={manyDayMemories}
        maxDays={5}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    expect(screen.getByText(/最近 \d+ 天/)).toBeInTheDocument();
    // Should only show memories from the last 5 days
    expect(screen.getByText('Memory content for mem-0')).toBeInTheDocument();
    expect(screen.getByText('Memory content for mem-4')).toBeInTheDocument();
    // Memories beyond maxDays should not be shown
    expect(screen.queryByText('Memory content for mem-9')).not.toBeInTheDocument();
  });

  it('displays different icons for different memory types', () => {
    const differentTypeMemories = [
      { ...mockMemories[0], memoryType: 'preference' as const },
      { ...mockMemories[1], memoryType: 'behavior' as const },
      { ...mockMemories[2], memoryType: 'interaction' as const }
    ];

    renderWithProviders(
      <MemoryTimelineView 
        memories={differentTypeMemories}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    // Icons should be rendered for each memory type
    // The exact icon testing would require more specific queries
    expect(screen.getByText('Memory content for mem-1')).toBeInTheDocument();
    expect(screen.getByText('Memory content for mem-2')).toBeInTheDocument();
    expect(screen.getByText('Memory content for mem-3')).toBeInTheDocument();
  });

  it('applies correct color schemes for different categories', () => {
    const differentCategoryMemories = [
      createMockMemory('mem-1', new Date(), 'matching'),
      createMockMemory('mem-2', subDays(new Date(), 1), 'collaboration'),
      createMockMemory('mem-3', subDays(new Date(), 2), 'chat'),
      createMockMemory('mem-4', subDays(new Date(), 3), 'general')
    ];

    renderWithProviders(
      <MemoryTimelineView 
        memories={differentCategoryMemories}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    // All categories should be displayed
    expect(screen.getByText('matching')).toBeInTheDocument();
    expect(screen.getByText('collaboration')).toBeInTheDocument();
    expect(screen.getByText('chat')).toBeInTheDocument();
    expect(screen.getByText('general')).toBeInTheDocument();
  });

  it('groups memories by date correctly', () => {
    const today = new Date();
    const yesterday = subDays(today, 1);
    
    const samedayMemories = [
      createMockMemory('mem-1', today),
      createMockMemory('mem-2', today),
      createMockMemory('mem-3', yesterday)
    ];

    renderWithProviders(
      <MemoryTimelineView 
        memories={samedayMemories}
        groupByDay={true}
        onMemoryClick={mockOnMemoryClick}
      />
    );

    // Should group multiple memories from the same day
    expect(screen.getByText('Memory content for mem-1')).toBeInTheDocument();
    expect(screen.getByText('Memory content for mem-2')).toBeInTheDocument();
    expect(screen.getByText('Memory content for mem-3')).toBeInTheDocument();
  });
});