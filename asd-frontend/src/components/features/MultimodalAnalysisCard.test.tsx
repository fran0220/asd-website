import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { MultimodalAnalysisCard } from './MultimodalAnalysisCard';

const MockRouter = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

describe('MultimodalAnalysisCard', () => {
  test('renders card correctly', () => {
    render(
      <MockRouter>
        <MultimodalAnalysisCard />
      </MockRouter>
    );

    expect(screen.getByText('多模态DSM-5测评')).toBeInTheDocument();
    expect(screen.getByText('通过上传或录制视频、音频和图像进行多模态分析，基于DSM-5标准提供AI驱动的专业行为观察和评估报告。')).toBeInTheDocument();
    expect(screen.getByText('开始分析')).toBeInTheDocument();
  });

  test('has hover effects', () => {
    render(
      <MockRouter>
        <MultimodalAnalysisCard />
      </MockRouter>
    );

    const card = screen.getByText('多模态DSM-5测评').closest('div');
    expect(card).toHaveStyle('cursor: pointer');
  });

  test('shows video icon', () => {
    render(
      <MockRouter>
        <MultimodalAnalysisCard />
      </MockRouter>
    );

    // Check if the icon container with video icon styling is present
    const iconContainer = screen.getByText('多模态DSM-5测评')
      .closest('[data-scope="card"]')
      ?.querySelector('[style*="purple"]');
    expect(iconContainer).toBeInTheDocument();
  });
});