import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from '../../../../components/ui/provider';
import { MatchingList } from '../MatchingList';
import * as matchingApi from '../../api';

// Mock the API hooks
vi.mock('../../api', () => ({
  useGetMatchingDisplayInfinite: vi.fn()
}));

const mockUseGetMatchingDisplayInfinite = vi.mocked(matchingApi.useGetMatchingDisplayInfinite);

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <Provider>
        {children}
      </Provider>
    </QueryClientProvider>
  );
};

describe('MatchingList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: undefined,
      error: null,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'pending',
    } as any);

    render(
      <MatchingList userRole="parent" />,
      { wrapper: createWrapper() }
    );

    expect(screen.getByText('加载匹配信息中...')).toBeInTheDocument();
  });

  it('renders error state correctly', () => {
    const error = new Error('Network error');
    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: undefined,
      error,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'error',
    } as any);

    render(
      <MatchingList userRole="parent" />,
      { wrapper: createWrapper() }
    );

    expect(screen.getByText('加载失败')).toBeInTheDocument();
    expect(screen.getByText('Network error')).toBeInTheDocument();
  });

  it('renders empty state for parent users', () => {
    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: { pages: [{ data: [], pagination: { page: 1, limit: 10, total: 0, hasMore: false } }] },
      error: null,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'success',
    } as any);

    render(
      <MatchingList userRole="parent" />,
      { wrapper: createWrapper() }
    );

    expect(screen.getByText('暂无专业顾问')).toBeInTheDocument();
    expect(screen.getByText('目前没有匹配的专业顾问，请稍后再来查看')).toBeInTheDocument();
  });

  it('renders empty state for professional users', () => {
    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: { pages: [{ data: [], pagination: { page: 1, limit: 10, total: 0, hasMore: false } }] },
      error: null,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'success',
    } as any);

    render(
      <MatchingList userRole="professional" />,
      { wrapper: createWrapper() }
    );

    expect(screen.getByText('暂无家长需求')).toBeInTheDocument();
    expect(screen.getByText('目前没有匹配的家长需求，请稍后再来查看')).toBeInTheDocument();
  });

  it('renders professional cards for parent users', () => {
    const mockData = [
      {
        id: 'prof-1',
        avatar: 'https://example.com/avatar.jpg',
        name: '张老师',
        specialties: ['数学', '物理'],
        location: '北京',
        hourlyRate: 300,
        rating: 4.5,
        availability: 'both' as const,
        experience: 5,
        certificationStatus: 'approved' as const
      }
    ];

    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: { pages: [{ data: mockData, pagination: { page: 1, limit: 10, total: 1, hasMore: false } }] },
      error: null,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'success',
    } as any);

    render(
      <MatchingList userRole="parent" />,
      { wrapper: createWrapper() }
    );

    expect(screen.getByText('张老师')).toBeInTheDocument();
    expect(screen.getByText('数学')).toBeInTheDocument();
    expect(screen.getByText('物理')).toBeInTheDocument();
  });

  it('renders parent need cards for professional users', () => {
    const mockData = [
      {
        id: 'need-1',
        parentName: '李妈妈',
        childAge: 8,
        needTitle: '数学辅导需求',
        location: '上海',
        budget: 250,
        urgency: 'medium' as const,
        serviceType: 'both' as const,
        createdAt: '2023-12-01T10:00:00Z',
        description: '孩子8岁，需要数学基础辅导'
      }
    ];

    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: { pages: [{ data: mockData, pagination: { page: 1, limit: 10, total: 1, hasMore: false } }] },
      error: null,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'success',
    } as any);

    render(
      <MatchingList userRole="professional" />,
      { wrapper: createWrapper() }
    );

    expect(screen.getByText('数学辅导需求')).toBeInTheDocument();
    expect(screen.getByText('李妈妈 · 孩子8岁')).toBeInTheDocument();
  });

  it('handles load more functionality', async () => {
    const fetchNextPage = vi.fn();
    
    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: { 
        pages: [{ 
          data: [{ id: 'prof-1', name: '张老师', specialties: [], location: '', hourlyRate: 300, availability: 'both', experience: 5, certificationStatus: 'approved', avatar: '' }], 
          pagination: { page: 1, limit: 10, total: 20, hasMore: true } 
        }] 
      },
      error: null,
      fetchNextPage,
      hasNextPage: true,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'success',
    } as any);

    render(
      <MatchingList userRole="parent" />,
      { wrapper: createWrapper() }
    );

    const loadMoreButton = screen.getByText('加载更多');
    expect(loadMoreButton).toBeInTheDocument();

    fireEvent.click(loadMoreButton);
    expect(fetchNextPage).toHaveBeenCalled();
  });

  it('shows loading more state when fetching next page', () => {
    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: { 
        pages: [{ 
          data: [{ id: 'prof-1', name: '张老师', specialties: [], location: '', hourlyRate: 300, availability: 'both', experience: 5, certificationStatus: 'approved', avatar: '' }], 
          pagination: { page: 1, limit: 10, total: 20, hasMore: true } 
        }] 
      },
      error: null,
      fetchNextPage: vi.fn(),
      hasNextPage: true,
      isFetching: false,
      isFetchingNextPage: true,
      status: 'success',
    } as any);

    render(
      <MatchingList userRole="parent" />,
      { wrapper: createWrapper() }
    );

    expect(screen.getByText('加载更多...')).toBeInTheDocument();
  });

  it('shows end message when no more pages', () => {
    const mockData = Array.from({ length: 15 }, (_, i) => ({
      id: `prof-${i}`,
      name: `老师${i}`,
      specialties: [],
      location: '',
      hourlyRate: 300,
      availability: 'both' as const,
      experience: 5,
      certificationStatus: 'approved' as const,
      avatar: ''
    }));

    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: { 
        pages: [{ 
          data: mockData, 
          pagination: { page: 1, limit: 15, total: 15, hasMore: false } 
        }] 
      },
      error: null,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'success',
    } as any);

    render(
      <MatchingList userRole="parent" />,
      { wrapper: createWrapper() }
    );

    expect(screen.getByText('已显示全部内容')).toBeInTheDocument();
  });

  it('handles card click events', async () => {
    const onCardClick = vi.fn();
    const mockData = [
      {
        id: 'prof-1',
        avatar: 'https://example.com/avatar.jpg',
        name: '张老师',
        specialties: ['数学'],
        location: '北京',
        hourlyRate: 300,
        rating: 4.5,
        availability: 'both' as const,
        experience: 5,
        certificationStatus: 'approved' as const
      }
    ];

    mockUseGetMatchingDisplayInfinite.mockReturnValue({
      data: { pages: [{ data: mockData, pagination: { page: 1, limit: 10, total: 1, hasMore: false } }] },
      error: null,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
      isFetching: false,
      isFetchingNextPage: false,
      status: 'success',
    } as any);

    render(
      <MatchingList userRole="parent" onCardClick={onCardClick} />,
      { wrapper: createWrapper() }
    );

    const card = screen.getByRole('button');
    fireEvent.click(card);

    expect(onCardClick).toHaveBeenCalledWith('prof-1');
  });
});