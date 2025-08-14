import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChakraProvider } from '@chakra-ui/react';
import ProfileBasicInfo from '../ProfileBasicInfo';
import { system } from '../../../../styles/theme';
import type { UserProfile } from '../../types';

// Test wrapper with Chakra UI provider
const renderWithChakra = (component: React.ReactElement) => {
  return render(
    <ChakraProvider value={system}>
      {component}
    </ChakraProvider>
  );
};

// Mock user profile data
const mockProfile: UserProfile = {
  id: 'user-123',
  email: 'test@example.com',
  name: '张三',
  image: 'https://example.com/avatar.jpg',
  emailVerified: true,
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-01-16T00:00:00.000Z',
  role: 'parent',
  phone: '+86 138-0013-8000',
  address: '北京市朝阳区',
  bio: '关注孩子成长的家长'
};

const mockProps = {
  profile: mockProfile,
  onEdit: vi.fn(),
  onChangePassword: vi.fn(),
  onChangeEmail: vi.fn(),
  onAvatarClick: vi.fn(),
  isLoading: false
};

describe('ProfileBasicInfo Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders basic profile information correctly', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      // Check basic info display
      expect(screen.getByText('基本信息')).toBeInTheDocument();
      expect(screen.getByText('张三')).toBeInTheDocument();
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
      expect(screen.getByText('+86 138-0013-8000')).toBeInTheDocument();
      expect(screen.getByText('北京市朝阳区')).toBeInTheDocument();
      expect(screen.getByText('关注孩子成长的家长')).toBeInTheDocument();
    });

    it('renders avatar with correct attributes', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      const avatar = screen.getByAltText('张三');
      expect(avatar).toBeInTheDocument();
      expect(avatar).toHaveAttribute('src', 'https://example.com/avatar.jpg');
    });

    it('displays fallback name when name is not provided', () => {
      const profileWithoutName = { ...mockProfile, name: null };
      renderWithChakra(<ProfileBasicInfo {...mockProps} profile={profileWithoutName} />);
      
      expect(screen.getByText('未设置姓名')).toBeInTheDocument();
    });

    it('displays fallback avatar when image is not provided', () => {
      const profileWithoutImage = { ...mockProfile, image: null };
      renderWithChakra(<ProfileBasicInfo {...mockProps} profile={profileWithoutImage} />);
      
      const avatar = screen.getByAltText('张三');
      expect(avatar).toHaveAttribute('src', '/default-avatar.png');
    });

    it('shows email verification status correctly', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      expect(screen.getByText('✓ 邮箱已验证')).toBeInTheDocument();
    });

    it('displays account creation date', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      expect(screen.getByText(/账户创建时间/)).toBeInTheDocument();
      expect(screen.getByText(/2024\/1\/15/)).toBeInTheDocument();
    });
  });

  describe('Conditional Rendering', () => {
    it('does not render optional fields when not provided', () => {
      const minimalProfile = {
        ...mockProfile,
        phone: undefined,
        address: undefined,
        bio: undefined
      };
      renderWithChakra(<ProfileBasicInfo {...mockProps} profile={minimalProfile} />);
      
      expect(screen.queryByText('+86 138-0013-8000')).not.toBeInTheDocument();
      expect(screen.queryByText('北京市朝阳区')).not.toBeInTheDocument();
      expect(screen.queryByText('关注孩子成长的家长')).not.toBeInTheDocument();
    });

    it('does not show email verification badge when email is not verified', () => {
      const unverifiedProfile = { ...mockProfile, emailVerified: false };
      renderWithChakra(<ProfileBasicInfo {...mockProps} profile={unverifiedProfile} />);
      
      expect(screen.queryByText('✓ 邮箱已验证')).not.toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('calls onEdit when edit button is clicked', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      const editButton = screen.getByRole('button', { name: /编辑/ });
      fireEvent.click(editButton);
      
      expect(mockProps.onEdit).toHaveBeenCalledTimes(1);
    });

    it('calls onAvatarClick when avatar is clicked', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      const avatar = screen.getByAltText('张三');
      fireEvent.click(avatar);
      
      expect(mockProps.onAvatarClick).toHaveBeenCalledTimes(1);
    });

    it('opens more actions menu when clicked', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      const moreButton = screen.getByRole('button', { name: '更多操作' });
      await user.click(moreButton);
      
      expect(screen.getByText('修改密码')).toBeInTheDocument();
      expect(screen.getByText('修改邮箱')).toBeInTheDocument();
    });

    it('calls onChangePassword when change password menu item is clicked', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      // Open menu first
      const moreButton = screen.getByRole('button', { name: '更多操作' });
      await user.click(moreButton);
      
      // Click change password option
      const changePasswordItem = screen.getByText('修改密码');
      await user.click(changePasswordItem);
      
      expect(mockProps.onChangePassword).toHaveBeenCalledTimes(1);
    });

    it('calls onChangeEmail when change email menu item is clicked', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      // Open menu first
      const moreButton = screen.getByRole('button', { name: '更多操作' });
      await user.click(moreButton);
      
      // Click change email option
      const changeEmailItem = screen.getByText('修改邮箱');
      await user.click(changeEmailItem);
      
      expect(mockProps.onChangeEmail).toHaveBeenCalledTimes(1);
    });
  });

  describe('Loading States', () => {
    it('disables buttons when loading', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} isLoading={true} />);
      
      const editButton = screen.getByRole('button', { name: /编辑/ });
      const moreButton = screen.getByRole('button', { name: '更多操作' });
      
      expect(editButton).toBeDisabled();
      expect(moreButton).toBeDisabled();
    });

    it('enables buttons when not loading', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} isLoading={false} />);
      
      const editButton = screen.getByRole('button', { name: /编辑/ });
      const moreButton = screen.getByRole('button', { name: '更多操作' });
      
      expect(editButton).not.toBeDisabled();
      expect(moreButton).not.toBeDisabled();
    });
  });

  describe('Avatar Interaction', () => {
    it('shows pointer cursor on avatar when onAvatarClick is provided', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      const avatar = screen.getByAltText('张三');
      expect(avatar).toHaveStyle({ cursor: 'pointer' });
    });

    it('shows default cursor on avatar when onAvatarClick is not provided', () => {
      const propsWithoutAvatarClick = { ...mockProps, onAvatarClick: undefined };
      renderWithChakra(<ProfileBasicInfo {...propsWithoutAvatarClick} />);
      
      const avatar = screen.getByAltText('张三');
      expect(avatar).toHaveStyle({ cursor: 'default' });
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels and roles', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      // Check button roles
      expect(screen.getByRole('button', { name: /编辑/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '更多操作' })).toBeInTheDocument();
      
      // Check menu button has proper attributes
      const moreButton = screen.getByRole('button', { name: '更多操作' });
      expect(moreButton).toHaveAttribute('aria-haspopup', 'menu');
      
      // Check image alt text
      expect(screen.getByAltText('张三')).toBeInTheDocument();
    });

    it('maintains semantic structure', () => {
      renderWithChakra(<ProfileBasicInfo {...mockProps} />);
      
      // Should have heading
      expect(screen.getByText('基本信息')).toBeInTheDocument();
      
      // Should have proper text hierarchy
      expect(screen.getByText('张三')).toBeInTheDocument();
      expect(screen.getByText('关注孩子成长的家长')).toBeInTheDocument();
    });
  });

  describe('Data Validation', () => {
    it('handles malformed dates gracefully', () => {
      const profileWithInvalidDate = {
        ...mockProfile,
        createdAt: 'invalid-date'
      };
      
      expect(() => {
        renderWithChakra(<ProfileBasicInfo {...mockProps} profile={profileWithInvalidDate} />);
      }).not.toThrow();
    });

    it('handles null/undefined profile values', () => {
      const profileWithNulls = {
        ...mockProfile,
        name: null,
        image: null,
        bio: null,
        phone: null,
        address: null
      };
      
      expect(() => {
        renderWithChakra(<ProfileBasicInfo {...mockProps} profile={profileWithNulls} />);
      }).not.toThrow();
      
      expect(screen.getByText('未设置姓名')).toBeInTheDocument();
    });
  });
});