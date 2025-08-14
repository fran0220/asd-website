import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Provider } from '../../../../components/ui/provider';
import { ParentNeedCard } from '../ParentNeedCard';
import type { ParentNeedCard as ParentNeedCardData } from '../../types';

const mockParentNeed: ParentNeedCardData = {
  id: 'need-1',
  parentName: '李妈妈',
  childAge: 8,
  needTitle: '数学辅导需求',
  location: '上海',
  budget: 250,
  urgency: 'medium',
  serviceType: 'both',
  createdAt: '2023-12-01T10:00:00Z',
  description: '孩子8岁，需要数学基础辅导'
};

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <Provider>
      {component}
    </Provider>
  );
};

describe('ParentNeedCard', () => {
  it('renders parent need information correctly', () => {
    renderWithProvider(
      <ParentNeedCard parentNeed={mockParentNeed} />
    );

    // Check need title
    expect(screen.getByText('数学辅导需求')).toBeInTheDocument();

    // Check parent and child info
    expect(screen.getByText('李妈妈 · 孩子8岁')).toBeInTheDocument();

    // Check location
    expect(screen.getByText('上海')).toBeInTheDocument();

    // Check budget
    expect(screen.getByText('预算: ¥250/小时')).toBeInTheDocument();

    // Check description
    expect(screen.getByText('孩子8岁，需要数学基础辅导')).toBeInTheDocument();

    // Check service type
    expect(screen.getByText('线上线下')).toBeInTheDocument();

    // Check urgency
    expect(screen.getByText('一般')).toBeInTheDocument();
  });

  it('handles click events correctly', () => {
    const handleClick = vi.fn();
    
    renderWithProvider(
      <ParentNeedCard 
        parentNeed={mockParentNeed} 
        onCardClick={handleClick}
      />
    );

    const card = screen.getByRole('button');
    fireEvent.click(card);

    expect(handleClick).toHaveBeenCalledWith('need-1');
  });

  it('renders different urgency levels correctly', () => {
    const highUrgencyNeed = {
      ...mockParentNeed,
      urgency: 'high' as const
    };

    renderWithProvider(
      <ParentNeedCard parentNeed={highUrgencyNeed} />
    );

    expect(screen.getByText('紧急')).toBeInTheDocument();
  });

  it('renders different service types correctly', () => {
    const onlineNeed = {
      ...mockParentNeed,
      serviceType: 'online' as const
    };

    renderWithProvider(
      <ParentNeedCard parentNeed={onlineNeed} />
    );

    expect(screen.getByText('线上服务')).toBeInTheDocument();
  });

  it('renders without description correctly', () => {
    const needWithoutDescription = {
      ...mockParentNeed,
      description: undefined
    };

    renderWithProvider(
      <ParentNeedCard parentNeed={needWithoutDescription} />
    );

    expect(screen.queryByText('孩子8岁，需要数学基础辅导')).not.toBeInTheDocument();
  });

  it('formats time correctly', () => {
    const recentNeed = {
      ...mockParentNeed,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
    };

    renderWithProvider(
      <ParentNeedCard parentNeed={recentNeed} />
    );

    expect(screen.getByText('2小时前')).toBeInTheDocument();
  });
});