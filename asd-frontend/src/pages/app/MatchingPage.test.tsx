import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from '../../components/ui/provider';
import { MatchingPage } from './MatchingPage';

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <Provider>
      {component}
    </Provider>
  );
};

describe('MatchingPage', () => {
  it('renders the page title and description', () => {
    renderWithProvider(<MatchingPage />);
    
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('匹配页面');
    expect(screen.getByText('在这里您可以找到合适的专业顾问进行咨询匹配')).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    renderWithProvider(<MatchingPage />);
    
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toBeVisible();
    expect(heading.tagName).toBe('H1');
  });

  it('centers content properly', () => {
    renderWithProvider(<MatchingPage />);
    
    const container = screen.getByRole('heading').parentElement;
    expect(container).toHaveStyle({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    });
  });
});