import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { ProfessionalProfileForm } from '../ProfessionalProfileForm';
import { system } from '../../../../../styles/theme';
import type { ProfessionalWithDetails } from '../../../types';

// Mock useToast
const mockToast = vi.fn();
vi.mock('@chakra-ui/react', async () => {
  const actual = await vi.importActual('@chakra-ui/react') as any;
  return {
    ...actual,
    useToast: () => mockToast
  };
});

// Mock the API hooks
const mockCreateProfessional = vi.fn();
const mockUpdateProfessional = vi.fn();

vi.mock('../../../api/professional-hooks', () => ({
  useCreateProfessional: () => ({
    mutateAsync: mockCreateProfessional,
    isPending: false
  }),
  useUpdateProfessional: () => ({
    mutateAsync: mockUpdateProfessional,
    isPending: false
  })
}));

// Mock the SpecializationSelector component
vi.mock('../SpecializationSelector', () => ({
  SpecializationSelector: ({ value, onChange, error, isDisabled }: any) => (
    <div data-testid="specialization-selector">
      <select
        data-testid="specialization-select"
        value={value?.[0] || ''}
        onChange={(e) => onChange([e.target.value])}
        disabled={isDisabled}
      >
        <option value="">Select specialization</option>
        <option value="autism-therapy">Autism Therapy</option>
        <option value="behavioral-intervention">Behavioral Intervention</option>
        <option value="speech-therapy">Speech Therapy</option>
      </select>
      {error && <div data-testid="specialization-error">{error}</div>}
    </div>
  )
}));

// Test wrapper
const createTestWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider value={system}>
        {children}
      </ChakraProvider>
    </QueryClientProvider>
  );
};

const mockProfessionalProfile: ProfessionalWithDetails = {
  id: 'prof-123',
  userId: 'user-123',
  organizationId: 'org-123',
  specializations: ['autism-therapy'],
  certifications: ['BCBA', 'Licensed Psychologist'],
  bio: 'Experienced professional with 10 years in autism therapy',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z'
};

describe('ProfessionalProfileForm', () => {
  const defaultProps = {
    userId: 'user-123',
    organizationId: 'org-123',
    onSuccess: vi.fn(),
    onCancel: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders create form correctly', () => {
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      expect(screen.getByText('Create Professional Profile')).toBeInTheDocument();
      expect(screen.getByText('Set up your professional profile to offer consultation services')).toBeInTheDocument();
      expect(screen.getByTestId('specialization-selector')).toBeInTheDocument();
      expect(screen.getByLabelText('Professional Certifications')).toBeInTheDocument();
      expect(screen.getByLabelText('Professional Bio')).toBeInTheDocument();
    });

    it('renders edit form correctly', () => {
      const Wrapper = createTestWrapper();
      render(
        <ProfessionalProfileForm 
          {...defaultProps} 
          professionalProfile={mockProfessionalProfile}
        />, 
        { wrapper: Wrapper }
      );

      expect(screen.getByText('Edit Professional Profile')).toBeInTheDocument();
      expect(screen.getByText('Update your professional information and qualifications')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Experienced professional with 10 years in autism therapy')).toBeInTheDocument();
    });

    it('displays existing certifications', () => {
      const Wrapper = createTestWrapper();
      render(
        <ProfessionalProfileForm 
          {...defaultProps} 
          professionalProfile={mockProfessionalProfile}
        />, 
        { wrapper: Wrapper }
      );

      expect(screen.getByText('BCBA ×')).toBeInTheDocument();
      expect(screen.getByText('Licensed Psychologist ×')).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors for required fields', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      const submitButton = screen.getByRole('button', { name: /Create Profile/ });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please select at least one specialization')).toBeInTheDocument();
        expect(screen.getByText('Professional bio is required')).toBeInTheDocument();
      });
    });

    it('validates bio minimum length', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      const bioTextarea = screen.getByLabelText('Professional Bio');
      await user.type(bioTextarea, 'Short bio');

      const submitButton = screen.getByRole('button', { name: /Create Profile/ });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Bio must be at least 50 characters')).toBeInTheDocument();
      });
    });

    it('validates bio maximum length', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      const bioTextarea = screen.getByLabelText('Professional Bio');
      const longBio = 'A'.repeat(1001);
      await user.type(bioTextarea, longBio);

      const submitButton = screen.getByRole('button', { name: /Create Profile/ });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Bio must be less than 1000 characters')).toBeInTheDocument();
      });
    });
  });

  describe('Certification Management', () => {
    it('adds new certification', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      const certificationInput = screen.getByPlaceholderText(/e.g., BCBA, Licensed Psychologist/);
      await user.type(certificationInput, 'New Certification');
      
      const addButton = screen.getByRole('button', { name: 'Add' });
      await user.click(addButton);

      expect(screen.getByText('New Certification ×')).toBeInTheDocument();
      expect(certificationInput).toHaveValue('');
    });

    it('prevents duplicate certifications', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      const certificationInput = screen.getByPlaceholderText(/e.g., BCBA, Licensed Psychologist/);
      
      // Add first certification
      await user.type(certificationInput, 'Same Certification');
      await user.click(screen.getByRole('button', { name: 'Add' }));
      
      // Try to add same certification again
      await user.type(certificationInput, 'Same Certification');
      await user.click(screen.getByRole('button', { name: 'Add' }));

      const certificationBadges = screen.getAllByText(/Same Certification ×/);
      expect(certificationBadges).toHaveLength(1);
    });

    it('removes certification when clicked', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(
        <ProfessionalProfileForm 
          {...defaultProps} 
          professionalProfile={mockProfessionalProfile}
        />, 
        { wrapper: Wrapper }
      );

      const certificationBadge = screen.getByText('BCBA ×');
      await user.click(certificationBadge);

      expect(screen.queryByText('BCBA ×')).not.toBeInTheDocument();
    });

    it('adds certification on Enter key', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      const certificationInput = screen.getByPlaceholderText(/e.g., BCBA, Licensed Psychologist/);
      await user.type(certificationInput, 'Enter Certification');
      await user.keyboard('{Enter}');

      expect(screen.getByText('Enter Certification ×')).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    it('creates new professional profile successfully', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      
      mockCreateProfessional.mockResolvedValue({});
      
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      // Fill out form
      const specializationSelect = screen.getByTestId('specialization-select');
      await user.selectOptions(specializationSelect, 'autism-therapy');

      const certificationInput = screen.getByPlaceholderText(/e.g., BCBA, Licensed Psychologist/);
      await user.type(certificationInput, 'Test Certification');
      await user.click(screen.getByRole('button', { name: 'Add' }));

      const bioTextarea = screen.getByLabelText('Professional Bio');
      await user.type(bioTextarea, 'This is a test bio that is long enough to meet the minimum requirements for the professional profile form.');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /Create Profile/ });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockCreateProfessional).toHaveBeenCalledWith({
          userId: 'user-123',
          organizationId: 'org-123',
          specializations: ['autism-therapy'],
          certifications: ['Test Certification'],
          bio: 'This is a test bio that is long enough to meet the minimum requirements for the professional profile form.'
        });
      });
    });

    it('updates existing professional profile successfully', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      
      mockUpdateProfessional.mockResolvedValue({});
      
      render(
        <ProfessionalProfileForm 
          {...defaultProps} 
          professionalProfile={mockProfessionalProfile}
        />, 
        { wrapper: Wrapper }
      );

      // Modify bio
      const bioTextarea = screen.getByLabelText('Professional Bio');
      await user.clear(bioTextarea);
      await user.type(bioTextarea, 'Updated bio that is long enough to meet the minimum requirements for validation.');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /Update Profile/ });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateProfessional).toHaveBeenCalledWith({
          id: 'prof-123',
          specializations: ['autism-therapy'],
          certifications: ['BCBA', 'Licensed Psychologist'],
          bio: 'Updated bio that is long enough to meet the minimum requirements for validation.'
        });
      });
    });

    it('calls onSuccess after successful creation', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      
      mockCreateProfessional.mockResolvedValue({});
      
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      // Fill minimal valid form
      const specializationSelect = screen.getByTestId('specialization-select');
      await user.selectOptions(specializationSelect, 'autism-therapy');

      const bioTextarea = screen.getByLabelText('Professional Bio');
      await user.type(bioTextarea, 'Valid bio that meets the minimum length requirement for professional profile.');

      await user.click(screen.getByRole('button', { name: /Create Profile/ }));

      await waitFor(() => {
        expect(defaultProps.onSuccess).toHaveBeenCalled();
      });
    });
  });

  describe('Loading States', () => {
    it('disables form during submission', async () => {
      // Re-mock with pending state
      vi.doMock('../../../api/professional-hooks', () => ({
        useCreateProfessional: () => ({
          mutateAsync: mockCreateProfessional,
          isPending: true
        }),
        useUpdateProfessional: () => ({
          mutateAsync: mockUpdateProfessional,
          isPending: false
        })
      }));

      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      const submitButton = screen.getByRole('button', { name: /Creating.../ });
      expect(submitButton).toBeDisabled();

      const bioTextarea = screen.getByLabelText('Professional Bio');
      expect(bioTextarea).toBeDisabled();
    });

    it('shows update loading state correctly', () => {
      // Re-mock with update pending state
      vi.doMock('../../../api/professional-hooks', () => ({
        useCreateProfessional: () => ({
          mutateAsync: mockCreateProfessional,
          isPending: false
        }),
        useUpdateProfessional: () => ({
          mutateAsync: mockUpdateProfessional,
          isPending: true
        })
      }));

      const Wrapper = createTestWrapper();
      render(
        <ProfessionalProfileForm 
          {...defaultProps} 
          professionalProfile={mockProfessionalProfile}
        />, 
        { wrapper: Wrapper }
      );

      expect(screen.getByRole('button', { name: /Updating.../ })).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('handles creation error gracefully', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      
      mockCreateProfessional.mockRejectedValue(new Error('Creation failed'));
      
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      // Fill valid form
      const specializationSelect = screen.getByTestId('specialization-select');
      await user.selectOptions(specializationSelect, 'autism-therapy');

      const bioTextarea = screen.getByLabelText('Professional Bio');
      await user.type(bioTextarea, 'Valid bio for testing error handling in the professional profile form.');

      await user.click(screen.getByRole('button', { name: /Create Profile/ }));

      // Toast error would be shown (mocked in actual implementation)
      await waitFor(() => {
        expect(mockCreateProfessional).toHaveBeenCalled();
      });
    });
  });

  describe('Form Interactions', () => {
    it('shows cancel button when onCancel is provided', () => {
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    });

    it('hides cancel button when onCancel is not provided', () => {
      const propsWithoutCancel = { ...defaultProps, onCancel: undefined };
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...propsWithoutCancel} />, { wrapper: Wrapper });

      expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
    });

    it('calls onCancel when cancel button is clicked', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      await user.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(defaultProps.onCancel).toHaveBeenCalled();
    });

    it('disables submit button when form is not dirty in edit mode', () => {
      const Wrapper = createTestWrapper();
      render(
        <ProfessionalProfileForm 
          {...defaultProps} 
          professionalProfile={mockProfessionalProfile}
        />, 
        { wrapper: Wrapper }
      );

      const submitButton = screen.getByRole('button', { name: /Update Profile/ });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('has proper form labels and structure', () => {
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      expect(screen.getByLabelText('Professional Certifications')).toBeInTheDocument();
      expect(screen.getByLabelText('Professional Bio')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Create Profile/ })).toBeInTheDocument();
    });

    it('shows helper text for form fields', () => {
      const Wrapper = createTestWrapper();
      render(<ProfessionalProfileForm {...defaultProps} />, { wrapper: Wrapper });

      expect(screen.getByText('Add your relevant certifications and credentials')).toBeInTheDocument();
      expect(screen.getByText('Describe your background, experience, and approach to consultation')).toBeInTheDocument();
    });
  });
});