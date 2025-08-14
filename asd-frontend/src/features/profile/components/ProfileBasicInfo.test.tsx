import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ChakraProvider, createSystem, defaultConfig } from '@chakra-ui/react';
import ProfileBasicInfo from './ProfileBasicInfo';
import type { UserProfile } from '../types';

const system = createSystem(defaultConfig);

const renderWithChakra = (component: React.ReactElement) => {
  return render(
    <ChakraProvider value={system}>
      {component}
    </ChakraProvider>
  );
};

// Mock react-icons for testing
vi.mock('react-icons/fi', () => ({
  FiMail: () => <div data-testid="mail-icon" />,
  FiPhone: () => <div data-testid="phone-icon" />,
  FiMapPin: () => <div data-testid="map-pin-icon" />,
  FiEdit3: () => <div data-testid="edit-icon" />,
  FiLock: () => <div data-testid="lock-icon" />,
  FiMoreVertical: () => <div data-testid="more-icon" />,
}));

const mockProfile: UserProfile = {
  id: '1',
  name: '测试用户',
  email: 'test@example.com',
  emailVerified: true,
  image: 'https://example.com/avatar.jpg',
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01'),
  phone: '13888888888',
  address: '测试地址',
  bio: '这是一个测试用户的简介',
  role: 'parent',
};

describe('ProfileBasicInfo', () => {
  const mockOnEdit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders user profile information correctly', () => {
    renderWithChakra(<ProfileBasicInfo profile={mockProfile} onEdit={mockOnEdit} onChangePassword={vi.fn()} onChangeEmail={vi.fn()} />);

    expect(screen.getByText('基本信息')).toBeInTheDocument();
    expect(screen.getByText('测试用户')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('13888888888')).toBeInTheDocument();
    expect(screen.getByText('测试地址')).toBeInTheDocument();
    expect(screen.getByText('这是一个测试用户的简介')).toBeInTheDocument();
  });

  it('shows email verified status when email is verified', () => {
    renderWithChakra(<ProfileBasicInfo profile={mockProfile} onEdit={mockOnEdit} onChangePassword={vi.fn()} onChangeEmail={vi.fn()} />);
    
    expect(screen.getByText('✓ 邮箱已验证')).toBeInTheDocument();
  });

  it('handles missing optional fields gracefully', () => {
    const minimalProfile: UserProfile = {
      id: '1',
      name: '简单用户',
      email: 'simple@example.com',
      emailVerified: false,
      image: null,
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-01'),
    };

    renderWithChakra(<ProfileBasicInfo profile={minimalProfile} onEdit={mockOnEdit} onChangePassword={vi.fn()} onChangeEmail={vi.fn()} />);

    expect(screen.getByText('简单用户')).toBeInTheDocument();
    expect(screen.queryByText('13888888888')).not.toBeInTheDocument();
    expect(screen.queryByText('测试地址')).not.toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', async () => {
    const user = userEvent.setup();
    
    renderWithChakra(<ProfileBasicInfo profile={mockProfile} onEdit={mockOnEdit} onChangePassword={vi.fn()} onChangeEmail={vi.fn()} />);

    const editButton = screen.getByRole('button', { name: /编辑/i });
    await user.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledTimes(1);
  });

  it('disables edit button when loading', () => {
    renderWithChakra(<ProfileBasicInfo profile={mockProfile} onEdit={mockOnEdit} onChangePassword={vi.fn()} onChangeEmail={vi.fn()} isLoading={true} />);

    const editButton = screen.getByRole('button', { name: /编辑/i });
    expect(editButton).toBeDisabled();
  });
});