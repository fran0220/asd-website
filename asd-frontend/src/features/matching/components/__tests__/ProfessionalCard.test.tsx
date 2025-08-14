import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Provider } from '../../../../components/ui/provider';
import { ProfessionalCard } from '../ProfessionalCard';
import type { ProfessionalCard as ProfessionalCardData } from '../../types';

const mockProfessional: ProfessionalCardData = {
  id: 'prof-1',
  avatar: 'https://example.com/avatar.jpg',
  name: '张老师',
  specialties: ['数学', '物理'],
  location: '北京',
  hourlyRate: 300,
  rating: 4.5,
  availability: 'both',
  experience: 5,
  certificationStatus: 'approved'
};

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <Provider>
      {component}
    </Provider>
  );
};

describe('ProfessionalCard', () => {
  it('renders professional information correctly', () => {
    renderWithProvider(
      <ProfessionalCard professional={mockProfessional} />
    );

    // Check name
    expect(screen.getByText('张老师')).toBeInTheDocument();

    // Check specialties
    expect(screen.getByText('数学')).toBeInTheDocument();
    expect(screen.getByText('物理')).toBeInTheDocument();

    // Check location
    expect(screen.getByText('北京')).toBeInTheDocument();

    // Check hourly rate
    expect(screen.getByText('¥300/小时')).toBeInTheDocument();

    // Check experience
    expect(screen.getByText('5年经验')).toBeInTheDocument();

    // Check rating
    expect(screen.getByText('4.5')).toBeInTheDocument();

    // Check certification status
    expect(screen.getByText('已认证')).toBeInTheDocument();

    // Check availability
    expect(screen.getByText('线上线下')).toBeInTheDocument();
  });

  it('handles click events correctly', () => {
    const handleClick = vi.fn();
    
    renderWithProvider(
      <ProfessionalCard 
        professional={mockProfessional} 
        onCardClick={handleClick}
      />
    );

    const card = screen.getByRole('button');
    fireEvent.click(card);

    expect(handleClick).toHaveBeenCalledWith('prof-1');
  });

  it('renders correctly without rating', () => {
    const professionalWithoutRating = {
      ...mockProfessional,
      rating: undefined
    };

    renderWithProvider(
      <ProfessionalCard professional={professionalWithoutRating} />
    );

    expect(screen.queryByText('4.5')).not.toBeInTheDocument();
  });

  it('renders different availability types correctly', () => {
    const onlineProfessional = {
      ...mockProfessional,
      availability: 'online' as const
    };

    renderWithProvider(
      <ProfessionalCard professional={onlineProfessional} />
    );

    expect(screen.getByText('线上服务')).toBeInTheDocument();
  });

  it('renders pending certification status correctly', () => {
    const pendingProfessional = {
      ...mockProfessional,
      certificationStatus: 'pending' as const
    };

    renderWithProvider(
      <ProfessionalCard professional={pendingProfessional} />
    );

    expect(screen.queryByText('已认证')).not.toBeInTheDocument();
  });
});