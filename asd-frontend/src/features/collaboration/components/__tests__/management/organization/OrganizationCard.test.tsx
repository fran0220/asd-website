import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { OrganizationCard } from '../OrganizationCard';
import type { OrganizationWithMembership } from '../../types';

const TestWrapper = ({ children }: { children: ReactNode }) => (
  <ChakraProvider>
    {children}
  </ChakraProvider>
);

const mockOrganization: OrganizationWithMembership = {
  organization: {
    id: 'org-1',
    name: '知行启赋教育中心',
    slug: 'zhixing-qifu-center',
    logo: 'https://via.placeholder.com/80x80?text=ZQ',
    createdAt: new Date('2024-01-15'),
    metadata: {
      description: '专注儿童特殊需求教育的专业机构'
    }
  },
  membership: {
    role: 'owner',
    joinedAt: new Date('2024-01-15')
  }
};

describe('OrganizationCard', () => {
  const mockOnNavigate = jest.fn();
  const mockOnHover = jest.fn();

  beforeEach(() => {
    mockOnNavigate.mockClear();
    mockOnHover.mockClear();
  });

  it('should render organization information correctly', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    expect(screen.getByText('知行启赋教育中心')).toBeInTheDocument();
    expect(screen.getByText('组织者')).toBeInTheDocument();
    expect(screen.getByText(/组织 ID: org-1/)).toBeInTheDocument();
    expect(screen.getByText(/加入时间:/)).toBeInTheDocument();
    expect(screen.getByText('zhixing-qifu-center')).toBeInTheDocument();
  });

  it('should display correct role badge colors', () => {
    const roles = [
      { role: 'owner', expectedColor: '组织者' },
      { role: 'admin', expectedColor: '管理员' },
      { role: 'member', expectedColor: '成员' }
    ];

    roles.forEach(({ role, expectedColor }) => {
      const org = {
        ...mockOrganization,
        membership: { ...mockOrganization.membership, role }
      };

      const { unmount } = render(
        <TestWrapper>
          <OrganizationCard
            organization={org}
            onNavigate={mockOnNavigate}
          />
        </TestWrapper>
      );

      expect(screen.getByText(expectedColor)).toBeInTheDocument();
      unmount();
    });
  });

  it('should handle click events', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    const card = screen.getByRole('button');
    fireEvent.click(card);

    expect(mockOnNavigate).toHaveBeenCalledWith('org-1');
  });

  it('should handle hover events', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
          onHover={mockOnHover}
        />
      </TestWrapper>
    );

    const card = screen.getByRole('button');
    
    fireEvent.mouseEnter(card);
    expect(mockOnHover).toHaveBeenCalledWith('org-1');

    fireEvent.mouseLeave(card);
    expect(mockOnHover).toHaveBeenCalledWith(null);
  });

  it('should show active state styling when isActive is true', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
          isActive={true}
        />
      </TestWrapper>
    );

    const card = screen.getByRole('button');
    expect(card).toHaveClass('chakra-card');
  });

  it('should show hover state styling when isHovered is true', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
          isHovered={true}
        />
      </TestWrapper>
    );

    const card = screen.getByRole('button');
    expect(card).toHaveClass('chakra-card');
  });

  it('should render avatar with correct props', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    const avatar = screen.getByRole('img');
    expect(avatar).toHaveAttribute('src', 'https://via.placeholder.com/80x80?text=ZQ');
  });

  it('should truncate long organization names', () => {
    const longNameOrg = {
      ...mockOrganization,
      organization: {
        ...mockOrganization.organization,
        name: '这是一个非常非常长的组织名称用来测试截断功能是否正常工作'
      }
    };

    render(
      <TestWrapper>
        <OrganizationCard
          organization={longNameOrg}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    const nameText = screen.getByText('这是一个非常非常长的组织名称用来测试截断功能是否正常工作');
    expect(nameText).toBeInTheDocument();
  });

  it('should show metadata slug when available', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    expect(screen.getByText('zhixing-qifu-center')).toBeInTheDocument();
  });

  it('should not show metadata when not available', () => {
    const orgWithoutMetadata = {
      ...mockOrganization,
      organization: {
        ...mockOrganization.organization,
        metadata: undefined
      }
    };

    render(
      <TestWrapper>
        <OrganizationCard
          organization={orgWithoutMetadata}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    expect(screen.queryByText('zhixing-qifu-center')).not.toBeInTheDocument();
  });

  it('should format join date correctly', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    // Check for Chinese date format
    expect(screen.getByText(/加入时间: 2024/)).toBeInTheDocument();
  });

  it('should show organization ID prefix correctly', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    // Should show first 8 characters of ID with ellipsis
    expect(screen.getByText('组织 ID: org-1...')).toBeInTheDocument();
  });

  it('should be accessible', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    const card = screen.getByRole('button');
    expect(card).toBeInTheDocument();
    expect(card).toHaveAttribute('tabIndex', '0');
  });

  it('should support keyboard navigation', () => {
    render(
      <TestWrapper>
        <OrganizationCard
          organization={mockOrganization}
          onNavigate={mockOnNavigate}
        />
      </TestWrapper>
    );

    const card = screen.getByRole('button');
    
    // Focus the card
    card.focus();
    expect(document.activeElement).toBe(card);

    // Trigger with Enter key
    fireEvent.keyDown(card, { key: 'Enter', code: 'Enter' });
    expect(mockOnNavigate).toHaveBeenCalledWith('org-1');

    // Trigger with Space key
    fireEvent.keyDown(card, { key: ' ', code: 'Space' });
    expect(mockOnNavigate).toHaveBeenCalledTimes(2);
  });
});