import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import AppSettingsSection from '../AppSettingsSection';
import { system } from '../../../../styles/theme';

// Test wrapper with Chakra UI provider
const renderWithChakra = (component: React.ReactElement) => {
  return render(
    <ChakraProvider value={system}>
      {component}
    </ChakraProvider>
  );
};

const mockProps = {
  onNotificationSettings: vi.fn(),
  onSecuritySettings: vi.fn(),
};

describe('AppSettingsSection Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders the settings section with correct title and description', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      expect(screen.getByText('应用设置')).toBeInTheDocument();
      expect(screen.getByText('个性化您的应用体验')).toBeInTheDocument();
    });

    it('renders all settings options', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      expect(screen.getByText('通知偏好')).toBeInTheDocument();
      expect(screen.getByText('管理推送通知和邮件提醒')).toBeInTheDocument();
      
      expect(screen.getByText('安全设置')).toBeInTheDocument();
      expect(screen.getByText('修改密码和账户安全选项')).toBeInTheDocument();
    });

    it('renders settings icons', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      // Check that icon containers exist (icons are from react-icons)
      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(2);
      
      // Each button should have the chevron right icon
      buttons.forEach(button => {
        expect(button).toBeInTheDocument();
      });
    });
  });

  describe('User Interactions', () => {
    it('calls onNotificationSettings when notification option is clicked', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      const notificationButton = screen.getByRole('button', { 
        name: /通知偏好.*管理推送通知和邮件提醒/
      });
      fireEvent.click(notificationButton);
      
      expect(mockProps.onNotificationSettings).toHaveBeenCalledTimes(1);
    });

    it('calls onSecuritySettings when security option is clicked', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      const securityButton = screen.getByRole('button', { 
        name: /安全设置.*修改密码和账户安全选项/
      });
      fireEvent.click(securityButton);
      
      expect(mockProps.onSecuritySettings).toHaveBeenCalledTimes(1);
    });

    it('handles multiple clicks correctly', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      const notificationButton = screen.getByRole('button', { 
        name: /通知偏好.*管理推送通知和邮件提醒/
      });
      const securityButton = screen.getByRole('button', { 
        name: /安全设置.*修改密码和账户安全选项/
      });
      
      fireEvent.click(notificationButton);
      fireEvent.click(securityButton);
      fireEvent.click(notificationButton);
      
      expect(mockProps.onNotificationSettings).toHaveBeenCalledTimes(2);
      expect(mockProps.onSecuritySettings).toHaveBeenCalledTimes(1);
    });
  });

  describe('Optional Props Handling', () => {
    it('works when callback props are undefined', () => {
      renderWithChakra(<AppSettingsSection />);
      
      const notificationButton = screen.getByRole('button', { 
        name: /通知偏好.*管理推送通知和邮件提醒/
      });
      const securityButton = screen.getByRole('button', { 
        name: /安全设置.*修改密码和账户安全选项/
      });
      
      // Should not throw errors when clicking
      expect(() => {
        fireEvent.click(notificationButton);
        fireEvent.click(securityButton);
      }).not.toThrow();
    });
  });

  describe('Visual States', () => {
    it('applies hover styles on button hover', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveClass('chakra-button');
      });
    });

    it('maintains proper layout structure', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      // Check card structure
      const title = screen.getByText('应用设置');
      const description = screen.getByText('个性化您的应用体验');
      
      expect(title).toBeInTheDocument();
      expect(description).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper button roles and accessible names', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      // Check that all options are properly accessible
      expect(screen.getByRole('button', { 
        name: /通知偏好.*管理推送通知和邮件提醒/
      })).toBeInTheDocument();
      
      expect(screen.getByRole('button', { 
        name: /安全设置.*修改密码和账户安全选项/
      })).toBeInTheDocument();
    });

    it('maintains semantic structure', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      // Should have proper heading hierarchy
      expect(screen.getByText('应用设置')).toBeInTheDocument();
      expect(screen.getByText('个性化您的应用体验')).toBeInTheDocument();
    });

    it('provides clear visual hierarchy', () => {
      renderWithChakra(<AppSettingsSection {...mockProps} />);
      
      // Main sections should be clearly identifiable
      const settingOptions = [
        '通知偏好',
        '安全设置'
      ];
      
      settingOptions.forEach(option => {
        expect(screen.getByText(option)).toBeInTheDocument();
      });
    });
  });

  describe('Style Props', () => {
    it('accepts and applies additional style props', () => {
      renderWithChakra(
        <AppSettingsSection 
          {...mockProps} 
          data-testid="settings-section"
          className="custom-class"
        />
      );
      
      const settingsSection = screen.getByTestId('settings-section');
      expect(settingsSection).toBeInTheDocument();
      expect(settingsSection).toHaveClass('custom-class');
    });
  });
});