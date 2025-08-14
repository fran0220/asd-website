import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from '../../../components/ui/provider';
import { MatchingPage } from '../MatchingPage';

// Mock the useAuth hook
vi.mock('../../../hooks/useAuth', () => ({
  useAuth: vi.fn()
}));

// Mock the MatchingList component
vi.mock('../../../features/matching/components/MatchingList', () => ({
  MatchingList: vi.fn(({ userRole }) => (
    <div data-testid="matching-list">
      Matching List for {userRole}
    </div>
  ))
}));

const mockUseAuth = vi.mocked(await import('../../../hooks/useAuth')).useAuth;

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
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

describe('MatchingPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: true,
      error: null,
      isAuthenticated: false,
      session: null,
      signOut: vi.fn(),
      refetch: vi.fn()
    });

    render(<MatchingPage />, { wrapper: createWrapper() });

    expect(screen.getByText('加载中...')).toBeInTheDocument();
  });

  it('renders error state correctly', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      error: new Error('Auth failed'),
      isAuthenticated: false,
      session: null,
      signOut: vi.fn(),
      refetch: vi.fn()
    });

    render(<MatchingPage />, { wrapper: createWrapper() });

    expect(screen.getByText('加载失败，请稍后重试')).toBeInTheDocument();
  });

  it('renders login required message when no user', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      error: null,
      isAuthenticated: false,
      session: null,
      signOut: vi.fn(),
      refetch: vi.fn()
    });

    render(<MatchingPage />, { wrapper: createWrapper() });

    expect(screen.getByText('请先登录')).toBeInTheDocument();
  });

  it('renders correctly for parent users', async () => {
    const mockUser = {
      id: '1',
      email: 'parent@test.com',
      name: 'Test Parent',
      role: 'parent'
    };

    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
      error: null,
      isAuthenticated: true,
      session: null,
      signOut: vi.fn(),
      refetch: vi.fn()
    });

    render(<MatchingPage />, { wrapper: createWrapper() });

    expect(screen.getByText('匹配')).toBeInTheDocument();
    expect(screen.getByText('找到合适的专业顾问为您提供服务')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByTestId('matching-list')).toBeInTheDocument();
      expect(screen.getByText('Matching List for parent')).toBeInTheDocument();
    });
  });

  it('renders correctly for professional users', async () => {
    const mockUser = {
      id: '2',
      email: 'professional@test.com',
      name: 'Test Professional',
      role: 'professional'
    };

    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
      error: null,
      isAuthenticated: true,
      session: null,
      signOut: vi.fn(),
      refetch: vi.fn()
    });

    render(<MatchingPage />, { wrapper: createWrapper() });

    expect(screen.getByText('匹配')).toBeInTheDocument();
    expect(screen.getByText('发现适合您专业技能的家长需求')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByTestId('matching-list')).toBeInTheDocument();
      expect(screen.getByText('Matching List for professional')).toBeInTheDocument();
    });
  });

  it('defaults to parent role when user role is not available', async () => {
    const mockUser = {
      id: '3',
      email: 'user@test.com',
      name: 'Test User',
      // role is undefined
    };

    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
      error: null,
      isAuthenticated: true,
      session: null,
      signOut: vi.fn(),
      refetch: vi.fn()
    });

    render(<MatchingPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Matching List for parent')).toBeInTheDocument();
    });
  });
});