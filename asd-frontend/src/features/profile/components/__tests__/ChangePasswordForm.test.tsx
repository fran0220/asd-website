import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChakraProvider } from '@chakra-ui/react';
import ChangePasswordForm from '../ChangePasswordForm';
import { system } from '../../../../styles/theme';
import { authClient } from '../../../../lib/auth-client';

// Mock auth client
vi.mock('../../../../lib/auth-client', () => ({
  authClient: {
    changePassword: vi.fn(),
  },
}));

// Test wrapper with Chakra UI provider
const renderWithChakra = (component: React.ReactElement) => {
  return render(
    <ChakraProvider value={system}>
      {component}
    </ChakraProvider>
  );
};

const mockProps = {
  onSuccess: vi.fn(),
  onCancel: vi.fn(),
};

const mockAuthClient = authClient as any;

describe('ChangePasswordForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthClient.changePassword.mockResolvedValue({ data: { success: true } });
  });

  describe('Rendering', () => {
    it('renders the form with all required fields', () => {
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      expect(screen.getByText('修改密码')).toBeInTheDocument();
      expect(screen.getByText('为了账户安全，请定期更新您的密码')).toBeInTheDocument();
      
      expect(screen.getByLabelText('当前密码')).toBeInTheDocument();
      expect(screen.getByLabelText('新密码')).toBeInTheDocument();
      expect(screen.getByLabelText('确认新密码')).toBeInTheDocument();
    });

    it('renders password strength indicator when new password is entered', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const newPasswordInput = screen.getByLabelText('新密码');
      await user.type(newPasswordInput, 'TestPassword123!');
      
      await waitFor(() => {
        expect(screen.getByText(/密码强度:/)).toBeInTheDocument();
      });
    });

    it('shows password match indicator when confirm password is entered', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const newPasswordInput = screen.getByLabelText('新密码');
      const confirmPasswordInput = screen.getByLabelText('确认新密码');
      
      await user.type(newPasswordInput, 'TestPassword123!');
      await user.type(confirmPasswordInput, 'TestPassword123!');
      
      await waitFor(() => {
        expect(screen.getByText('密码匹配')).toBeInTheDocument();
      });
    });

    it('renders form action buttons', () => {
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      expect(screen.getByRole('button', { name: '取消' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '修改密码' })).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors for empty fields', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('请输入当前密码')).toBeInTheDocument();
        expect(screen.getByText('请输入新密码')).toBeInTheDocument();
        expect(screen.getByText('请确认新密码')).toBeInTheDocument();
      });
    });

    it('validates minimum password length', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const currentPasswordInput = screen.getByLabelText('当前密码');
      const newPasswordInput = screen.getByLabelText('新密码');
      
      await user.type(currentPasswordInput, '123');
      await user.type(newPasswordInput, '123');
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('密码至少6位')).toBeInTheDocument();
        expect(screen.getByText('密码至少8位')).toBeInTheDocument();
      });
    });

    it('validates password complexity requirements', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const newPasswordInput = screen.getByLabelText('新密码');
      await user.type(newPasswordInput, 'simplepassword');
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('密码必须包含大写字母、小写字母和数字')).toBeInTheDocument();
      });
    });

    it('validates password confirmation match', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const newPasswordInput = screen.getByLabelText('新密码');
      const confirmPasswordInput = screen.getByLabelText('确认新密码');
      
      await user.type(newPasswordInput, 'TestPassword123!');
      await user.type(confirmPasswordInput, 'DifferentPassword123!');
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('两次输入的密码不一致')).toBeInTheDocument();
      });
    });
  });

  describe('Password Strength Indicator', () => {
    it('shows weak strength for simple passwords', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const newPasswordInput = screen.getByLabelText('新密码');
      await user.type(newPasswordInput, 'password');
      
      await waitFor(() => {
        expect(screen.getByText('密码强度: 弱')).toBeInTheDocument();
      });
    });

    it('shows strong strength for complex passwords', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const newPasswordInput = screen.getByLabelText('新密码');
      await user.type(newPasswordInput, 'StrongPassword123!@#');
      
      await waitFor(() => {
        expect(screen.getByText('密码强度: 很强')).toBeInTheDocument();
      });
    });
  });

  describe('Password Visibility Toggle', () => {
    it('toggles current password visibility', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const currentPasswordInput = screen.getByLabelText('当前密码');
      expect(currentPasswordInput).toHaveAttribute('type', 'password');
      
      const toggleButtons = screen.getAllByRole('button', { name: '' });
      const currentPasswordToggle = toggleButtons[0]; // First toggle button
      
      await user.click(currentPasswordToggle);
      expect(currentPasswordInput).toHaveAttribute('type', 'text');
      
      await user.click(currentPasswordToggle);
      expect(currentPasswordInput).toHaveAttribute('type', 'password');
    });

    it('toggles new password visibility', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const newPasswordInput = screen.getByLabelText('新密码');
      expect(newPasswordInput).toHaveAttribute('type', 'password');
      
      const toggleButtons = screen.getAllByRole('button', { name: '' });
      const newPasswordToggle = toggleButtons[1]; // Second toggle button
      
      await user.click(newPasswordToggle);
      expect(newPasswordInput).toHaveAttribute('type', 'text');
    });
  });

  describe('Form Submission', () => {
    it('submits form with valid data', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      await user.type(screen.getByLabelText('当前密码'), 'OldPassword123!');
      await user.type(screen.getByLabelText('新密码'), 'NewPassword123!');
      await user.type(screen.getByLabelText('确认新密码'), 'NewPassword123!');
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(mockAuthClient.changePassword).toHaveBeenCalledWith({
          currentPassword: 'OldPassword123!',
          newPassword: 'NewPassword123!',
          revokeOtherSessions: false,
        });
      });
    });

    it('calls onSuccess callback on successful submission', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      await user.type(screen.getByLabelText('当前密码'), 'OldPassword123!');
      await user.type(screen.getByLabelText('新密码'), 'NewPassword123!');
      await user.type(screen.getByLabelText('确认新密码'), 'NewPassword123!');
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(mockProps.onSuccess).toHaveBeenCalledTimes(1);
      });
    });

    it('shows error message on submission failure', async () => {
      const user = userEvent.setup();
      mockAuthClient.changePassword.mockResolvedValue({
        error: { message: '当前密码错误' }
      });
      
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      await user.type(screen.getByLabelText('当前密码'), 'WrongPassword123!');
      await user.type(screen.getByLabelText('新密码'), 'NewPassword123!');
      await user.type(screen.getByLabelText('确认新密码'), 'NewPassword123!');
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('当前密码错误')).toBeInTheDocument();
      });
    });

    it('shows loading state during submission', async () => {
      const user = userEvent.setup();
      let resolvePromise: (value: any) => void;
      mockAuthClient.changePassword.mockReturnValue(
        new Promise(resolve => { resolvePromise = resolve; })
      );
      
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      await user.type(screen.getByLabelText('当前密码'), 'OldPassword123!');
      await user.type(screen.getByLabelText('新密码'), 'NewPassword123!');
      await user.type(screen.getByLabelText('确认新密码'), 'NewPassword123!');
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      expect(screen.getByText('修改中...')).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
      
      // Resolve the promise
      resolvePromise!({ data: { success: true } });
    });
  });

  describe('Cancel Functionality', () => {
    it('calls onCancel when cancel button is clicked', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const cancelButton = screen.getByRole('button', { name: '取消' });
      await user.click(cancelButton);
      
      expect(mockProps.onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('Form Reset', () => {
    it('resets form after successful submission', async () => {
      const user = userEvent.setup();
      renderWithChakra(<ChangePasswordForm {...mockProps} />);
      
      const currentPasswordInput = screen.getByLabelText('当前密码');
      const newPasswordInput = screen.getByLabelText('新密码');
      const confirmPasswordInput = screen.getByLabelText('确认新密码');
      
      await user.type(currentPasswordInput, 'OldPassword123!');
      await user.type(newPasswordInput, 'NewPassword123!');
      await user.type(confirmPasswordInput, 'NewPassword123!');
      
      const submitButton = screen.getByRole('button', { name: '修改密码' });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(currentPasswordInput).toHaveValue('');
        expect(newPasswordInput).toHaveValue('');
        expect(confirmPasswordInput).toHaveValue('');
      });
    });
  });
});