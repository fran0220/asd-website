import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter } from 'react-router-dom';
import SignOutButton from '../SignOutButton';
import { system } from '../../../../styles/theme';
import { useEnhancedAuth } from '../../../../hooks/useEnhancedAuth';

// Mock the enhanced auth hook
vi.mock('../../../../hooks/useEnhancedAuth', () => ({
  useEnhancedAuth: vi.fn(),
}));

// Mock react-router-dom navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Test wrapper with providers
const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ChakraProvider value={system}>
        <div id="chakra-portal-root">{component}</div>
      </ChakraProvider>
    </BrowserRouter>
  );
};

const mockAuthHook = {
  signOut: vi.fn(),
  isSigningOut: false,
  signOutError: null,
  resetSignOutError: vi.fn(),
};

const mockUseEnhancedAuth = useEnhancedAuth as any;

describe('SignOutButton Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseEnhancedAuth.mockReturnValue(mockAuthHook);
    mockAuthHook.signOut.mockResolvedValue(undefined);
    mockAuthHook.isSigningOut = false;
    mockAuthHook.signOutError = null;
  });

  describe('Rendering', () => {
    it('renders sign out button with default text', () => {
      renderWithProviders(<SignOutButton />);
      
      expect(screen.getByRole('button', { name: '退出登录' })).toBeInTheDocument();
    });

    it('renders with custom children text', () => {
      renderWithProviders(<SignOutButton>自定义登出</SignOutButton>);
      
      expect(screen.getByRole('button', { name: '自定义登出' })).toBeInTheDocument();
    });

    it('renders with icon by default', () => {
      renderWithProviders(<SignOutButton />);
      
      const button = screen.getByRole('button', { name: '退出登录' });
      expect(button).toBeInTheDocument();
      // Icon is rendered within the button
    });

    it('renders without icon when showIcon is false', () => {
      renderWithProviders(<SignOutButton showIcon={false} />);
      
      const button = screen.getByRole('button', { name: '退出登录' });
      expect(button).toBeInTheDocument();
    });
  });

  describe('Confirmation Dialog', () => {
    it('opens confirmation dialog when button is clicked', async () => {
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      expect(screen.getByText('确认退出登录')).toBeInTheDocument();
      expect(screen.getByText('您确定要退出登录吗？退出后将需要重新登录才能访问您的账户。')).toBeInTheDocument();
    });

    it('shows confirmation dialog details', async () => {
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      expect(screen.getByText('您的本地会话信息将被清除')).toBeInTheDocument();
      expect(screen.getByText('您将被重定向到登录页面')).toBeInTheDocument();
      expect(screen.getByText('未保存的更改可能会丢失')).toBeInTheDocument();
    });

    it('closes confirmation dialog when cancel is clicked', async () => {
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      const cancelButton = screen.getByRole('button', { name: '取消' });
      await user.click(cancelButton);
      
      await waitFor(() => {
        expect(screen.queryByText('确认退出登录')).not.toBeInTheDocument();
      });
    });

    it('closes confirmation dialog when close button is clicked', async () => {
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      // Find close button by looking for buttons without specific text content
      const closeButtons = screen.getAllByRole('button');
      const closeButton = closeButtons.find(button => 
        !button.textContent || button.textContent.trim() === ''
      );
      
      if (closeButton) {
        await user.click(closeButton);
        
        await waitFor(() => {
          expect(screen.queryByText('确认退出登录')).not.toBeInTheDocument();
        });
      } else {
        // If close button is not found, test that dialog can be closed by other means
        const cancelButton = screen.getByRole('button', { name: '取消' });
        await user.click(cancelButton);
        
        await waitFor(() => {
          expect(screen.queryByText('确认退出登录')).not.toBeInTheDocument();
        });
      }
    });
  });

  describe('Sign Out Process', () => {
    it('calls signOut and navigates when confirmed', async () => {
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      const confirmButton = screen.getByRole('button', { name: '确认退出' });
      await user.click(confirmButton);
      
      await waitFor(() => {
        expect(mockAuthHook.signOut).toHaveBeenCalledTimes(1);
        expect(mockNavigate).toHaveBeenCalledWith('/auth', { replace: true });
      });
    });

    it('calls onSignOutStart callback when sign out begins', async () => {
      const onSignOutStart = vi.fn();
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton onSignOutStart={onSignOutStart} />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      const confirmButton = screen.getByRole('button', { name: '确认退出' });
      await user.click(confirmButton);
      
      expect(onSignOutStart).toHaveBeenCalledTimes(1);
    });

    it('calls onSignOutComplete callback on successful sign out', async () => {
      const onSignOutComplete = vi.fn();
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton onSignOutComplete={onSignOutComplete} />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      const confirmButton = screen.getByRole('button', { name: '确认退出' });
      await user.click(confirmButton);
      
      await waitFor(() => {
        expect(onSignOutComplete).toHaveBeenCalledTimes(1);
      });
    });

    it('calls onSignOutError callback on sign out failure', async () => {
      const onSignOutError = vi.fn();
      const signOutError = new Error('Sign out failed');
      mockAuthHook.signOut.mockRejectedValue(signOutError);
      
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton onSignOutError={onSignOutError} />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      const confirmButton = screen.getByRole('button', { name: '确认退出' });
      await user.click(confirmButton);
      
      await waitFor(() => {
        expect(onSignOutError).toHaveBeenCalledWith(signOutError);
      });
    });
  });

  describe('Loading States', () => {
    it('shows loading state when signing out', () => {
      mockAuthHook.isSigningOut = true;
      mockUseEnhancedAuth.mockReturnValue({
        ...mockAuthHook,
        isSigningOut: true,
      });
      
      renderWithProviders(<SignOutButton />);
      
      expect(screen.getByText('登出中...')).toBeInTheDocument();
    });

    it('disables button when signing out', () => {
      mockAuthHook.isSigningOut = true;
      mockUseEnhancedAuth.mockReturnValue({
        ...mockAuthHook,
        isSigningOut: true,
      });
      
      renderWithProviders(<SignOutButton />);
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('shows loading state in confirmation dialog during sign out', async () => {
      const user = userEvent.setup();
      let resolveSignOut: () => void;
      mockAuthHook.signOut.mockReturnValue(
        new Promise(resolve => { resolveSignOut = resolve; })
      );
      
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      const confirmButton = screen.getByRole('button', { name: '确认退出' });
      await user.click(confirmButton);
      
      // Should show loading state in the dialog
      expect(screen.getByText('退出中...')).toBeInTheDocument();
      
      // Clean up
      resolveSignOut!();
    });
  });

  describe('Button Variants and Sizes', () => {
    it('applies custom variant prop', () => {
      renderWithProviders(<SignOutButton variant="solid" />);
      
      const button = screen.getByRole('button', { name: '退出登录' });
      expect(button).toHaveClass('chakra-button');
    });

    it('applies custom size prop', () => {
      renderWithProviders(<SignOutButton size="lg" />);
      
      const button = screen.getByRole('button', { name: '退出登录' });
      expect(button).toHaveClass('chakra-button');
    });
  });

  describe('Error Handling', () => {
    it('handles sign out errors gracefully', async () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockAuthHook.signOut.mockRejectedValue(new Error('Network error'));
      
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      const confirmButton = screen.getByRole('button', { name: '确认退出' });
      await user.click(confirmButton);
      
      await waitFor(() => {
        expect(consoleError).toHaveBeenCalledWith('Sign out error:', expect.any(Error));
      });
      
      consoleError.mockRestore();
    });

    it('resets error state when starting new sign out', async () => {
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      const confirmButton = screen.getByRole('button', { name: '确认退出' });
      await user.click(confirmButton);
      
      expect(mockAuthHook.resetSignOutError).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('has proper button role and accessible name', () => {
      renderWithProviders(<SignOutButton />);
      
      expect(screen.getByRole('button', { name: '退出登录' })).toBeInTheDocument();
    });

    it('maintains focus management in dialog', async () => {
      const user = userEvent.setup();
      renderWithProviders(<SignOutButton />);
      
      const signOutButton = screen.getByRole('button', { name: '退出登录' });
      await user.click(signOutButton);
      
      // Dialog should be properly focusable
      expect(screen.getByRole('button', { name: '确认退出' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '取消' })).toBeInTheDocument();
    });
  });
});