import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ProfessionalCard } from '../profile/ProfessionalCard';
import type { ProfessionalWithDetails } from '../../types';

// Mock Chakra UI components
vi.mock('@chakra-ui/react', () => ({
  Card: ({ children, ...props }: any) => <div data-testid="card" {...props}>{children}</div>,
  CardBody: ({ children }: any) => <div data-testid="card-body">{children}</div>,
  VStack: ({ children }: any) => <div data-testid="vstack">{children}</div>,
  HStack: ({ children }: any) => <div data-testid="hstack">{children}</div>,
  Text: ({ children, ...props }: any) => <span data-testid="text" {...props}>{children}</span>,
  Avatar: ({ name, ...props }: any) => <div data-testid="avatar" data-name={name} {...props} />,
  Badge: ({ children, ...props }: any) => <span data-testid="badge" {...props}>{children}</span>,
  Button: ({ children, onClick, ...props }: any) => (
    <button data-testid="button" onClick={onClick} {...props}>{children}</button>
  ),
  IconButton: ({ onClick, title, ...props }: any) => (
    <button data-testid="icon-button" onClick={onClick} title={title} {...props} />
  ),
  Box: ({ children }: any) => <div data-testid="box">{children}</div>,
  Skeleton: ({ ...props }: any) => <div data-testid="skeleton" {...props} />,
  Separator: () => <hr data-testid="separator" />
}));

// Mock react-icons
vi.mock('react-icons/fi', () => ({
  FiUser: () => <span data-testid="fi-user" />,
  FiDollarSign: () => <span data-testid="fi-dollar-sign" />,
  FiClock: () => <span data-testid="fi-clock" />,
  FiCalendar: () => <span data-testid="fi-calendar" />,
  FiEdit: () => <span data-testid="fi-edit" />
}));

const mockProfessional: ProfessionalWithDetails = {
  id: 'prof-1',
  userId: 'user-1',
  organizationId: 'org-1',
  specializations: ['ASD Assessment', 'Behavioral Analysis'],
  certifications: ['BCBA', 'Licensed Psychologist'],
  bio: 'Experienced professional with 10+ years in autism spectrum disorder assessment and intervention.',
  isActive: true,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  serviceOfferings: [
    {
      id: 'service-1',
      professionalId: 'prof-1',
      consultationType: 'INITIAL_ASSESSMENT' as const,
      duration: 60,
      rate: 150,
      description: 'Comprehensive initial assessment',
      isActive: true
    }
  ],
  availability: [
    {
      id: 'avail-1',
      professionalId: 'prof-1',
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '17:00',
      timeZone: 'America/New_York',
      isRecurring: true
    }
  ],
  user: {
    name: 'Dr. Jane Smith',
    email: 'jane.smith@example.com',
    image: 'https://example.com/avatar.jpg'
  }
};

describe('ProfessionalCard', () => {
  it('renders professional information correctly', () => {
    render(<ProfessionalCard professional={mockProfessional} />);
    
    // Check if professional name is displayed
    expect(screen.getByText('Dr. Jane Smith')).toBeInTheDocument();
    
    // Check if email is displayed
    expect(screen.getByText('jane.smith@example.com')).toBeInTheDocument();
    
    // Check if active status is shown
    expect(screen.getByText('Active')).toBeInTheDocument();
    
    // Check if specializations are displayed
    expect(screen.getByText('ASD Assessment')).toBeInTheDocument();
    expect(screen.getByText('Behavioral Analysis')).toBeInTheDocument();
  });

  it('shows loading state when isLoading is true', () => {
    render(<ProfessionalCard professional={mockProfessional} isLoading={true} />);
    
    // Check if skeleton elements are present
    expect(screen.getAllByTestId('skeleton')).toHaveLength(6);
  });

  it('displays bio when provided', () => {
    render(<ProfessionalCard professional={mockProfessional} variant="full" />);
    
    expect(screen.getByText(/Experienced professional with 10\+ years/)).toBeInTheDocument();
  });

  it('shows service rate information', () => {
    render(<ProfessionalCard professional={mockProfessional} variant="full" />);
    
    expect(screen.getByText('$150/hr')).toBeInTheDocument();
  });

  it('displays availability information', () => {
    render(<ProfessionalCard professional={mockProfessional} variant="full" />);
    
    expect(screen.getByText('1 availability slots')).toBeInTheDocument();
  });

  it('shows edit button when canManage is true', () => {
    const mockOnEdit = vi.fn();
    render(
      <ProfessionalCard 
        professional={mockProfessional} 
        canManage={true}
        onEdit={mockOnEdit}
      />
    );
    
    const editButton = screen.getByTestId('icon-button');
    expect(editButton).toBeInTheDocument();
    expect(editButton).toHaveAttribute('title', 'Edit Profile');
  });

  it('shows book button when professional is ready', () => {
    const mockOnBook = vi.fn();
    render(
      <ProfessionalCard 
        professional={mockProfessional} 
        onBook={mockOnBook}
      />
    );
    
    expect(screen.getByText('Book')).toBeInTheDocument();
  });

  it('shows ready status when professional has services and availability', () => {
    render(<ProfessionalCard professional={mockProfessional} variant="full" />);
    
    expect(screen.getByText('✓ Ready to accept consultations')).toBeInTheDocument();
  });

  it('shows setup required when professional lacks services', () => {
    const professionalWithoutServices = {
      ...mockProfessional,
      serviceOfferings: []
    };
    
    render(<ProfessionalCard professional={professionalWithoutServices} variant="full" />);
    
    expect(screen.getByText(/Setup required: Add service offerings/)).toBeInTheDocument();
  });

  it('shows inactive status when professional is not active', () => {
    const inactiveProfessional = {
      ...mockProfessional,
      isActive: false
    };
    
    render(<ProfessionalCard professional={inactiveProfessional} variant="full" />);
    
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    expect(screen.getByText('This professional profile is currently inactive')).toBeInTheDocument();
  });

  it('handles compact variant correctly', () => {
    render(<ProfessionalCard professional={mockProfessional} variant="compact" />);
    
    // Should show basic info but not detailed sections
    expect(screen.getByText('Dr. Jane Smith')).toBeInTheDocument();
    expect(screen.queryByText(/Experienced professional/)).not.toBeInTheDocument();
  });
});