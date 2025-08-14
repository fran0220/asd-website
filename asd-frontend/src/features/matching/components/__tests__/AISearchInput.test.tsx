import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { Provider } from '../../../../components/ui/provider';
import { AISearchInput } from '../AISearchInput';

// Mock the useDebounce hook
vi.mock('../../../../hooks/useDebounce', () => ({
  useDebounce: vi.fn((value, delay) => value),
}));

const renderWithProvider = (ui: React.ReactElement) => {
  return render(<Provider>{ui}</Provider>);
};

const mockProps = {
  onSearch: vi.fn(),
  isSearching: false,
  placeholder: "测试占位符文本",
  searchHistory: ["历史搜索1", "历史搜索2"],
  searchSuggestions: ["建议搜索1", "建议搜索2"],
  onSuggestionSelect: vi.fn(),
  onHistorySelect: vi.fn(),
};

describe('AISearchInput', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders with correct placeholder', () => {
    renderWithProvider(<AISearchInput {...mockProps} />);
    expect(screen.getByPlaceholderText("测试占位符文本")).toBeInTheDocument();
  });

  it('displays search button', () => {
    renderWithProvider(<AISearchInput {...mockProps} />);
    expect(screen.getByLabelText("AI搜索")).toBeInTheDocument();
  });

  it('shows loading spinner when searching', () => {
    renderWithProvider(<AISearchInput {...mockProps} isSearching={true} />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('calls onSearch when form is submitted', async () => {
    const user = userEvent.setup();
    renderWithProvider(<AISearchInput {...mockProps} />);
    
    const input = screen.getByPlaceholderText("测试占位符文本");
    await user.type(input, '测试搜索');
    
    const searchButton = screen.getByLabelText("AI搜索");
    await user.click(searchButton);
    
    expect(mockProps.onSearch).toHaveBeenCalledWith('测试搜索');
  });

  it('calls onSearch when Enter key is pressed', async () => {
    const user = userEvent.setup();
    renderWithProvider(<AISearchInput {...mockProps} />);
    
    const input = screen.getByPlaceholderText("测试占位符文本");
    await user.type(input, '测试搜索{enter}');
    
    expect(mockProps.onSearch).toHaveBeenCalledWith('测试搜索');
  });

  it('does not call onSearch with empty input', async () => {
    const user = userEvent.setup();
    renderWithProvider(<AISearchInput {...mockProps} />);
    
    const searchButton = screen.getByLabelText("AI搜索");
    await user.click(searchButton);
    
    expect(mockProps.onSearch).not.toHaveBeenCalled();
  });

  it('shows suggestions and history when input is focused', async () => {
    const user = userEvent.setup();
    renderWithProvider(<AISearchInput {...mockProps} />);
    
    const input = screen.getByPlaceholderText("测试占位符文本");
    await user.click(input);
    
    await waitFor(() => {
      expect(screen.getByText("建议搜索1")).toBeInTheDocument();
      expect(screen.getByText("建议搜索2")).toBeInTheDocument();
      expect(screen.getByText("历史搜索1")).toBeInTheDocument();
      expect(screen.getByText("历史搜索2")).toBeInTheDocument();
      expect(screen.getByText("搜索历史")).toBeInTheDocument();
    });
  });

  it('calls onSuggestionSelect when suggestion is clicked', async () => {
    const user = userEvent.setup();
    renderWithProvider(<AISearchInput {...mockProps} />);
    
    const input = screen.getByPlaceholderText("测试占位符文本");
    await user.click(input);
    
    await waitFor(() => {
      const suggestion = screen.getByText("建议搜索1");
      expect(suggestion).toBeInTheDocument();
    });
    
    await user.click(screen.getByText("建议搜索1"));
    
    expect(mockProps.onSuggestionSelect).toHaveBeenCalledWith("建议搜索1");
    expect(mockProps.onSearch).toHaveBeenCalledWith("建议搜索1");
  });

  it('calls onHistorySelect when history item is clicked', async () => {
    const user = userEvent.setup();
    renderWithProvider(<AISearchInput {...mockProps} />);
    
    const input = screen.getByPlaceholderText("测试占位符文本");
    await user.click(input);
    
    await waitFor(() => {
      const historyItem = screen.getByText("历史搜索1");
      expect(historyItem).toBeInTheDocument();
    });
    
    await user.click(screen.getByText("历史搜索1"));
    
    expect(mockProps.onHistorySelect).toHaveBeenCalledWith("历史搜索1");
    expect(mockProps.onSearch).toHaveBeenCalledWith("历史搜索1");
  });

  it('does not show suggestions when no suggestions or history available', () => {
    renderWithProvider(<AISearchInput {...mockProps} searchHistory={[]} searchSuggestions={[]} />);
    
    const input = screen.getByPlaceholderText("测试占位符文本");
    fireEvent.focus(input);
    
    expect(screen.queryByText("搜索历史")).not.toBeInTheDocument();
  });

  it('disables search button when searching', () => {
    renderWithProvider(<AISearchInput {...mockProps} isSearching={true} />);
    
    const input = screen.getByPlaceholderText("测试占位符文本");
    fireEvent.change(input, { target: { value: '测试' } });
    
    // Search button should be replaced by spinner when searching
    expect(screen.queryByLabelText("AI搜索")).not.toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('handles escape key to close suggestions', async () => {
    const user = userEvent.setup();
    renderWithProvider(<AISearchInput {...mockProps} />);
    
    const input = screen.getByPlaceholderText("测试占位符文本");
    await user.click(input);
    
    // Wait for suggestions to appear
    await waitFor(() => {
      expect(screen.getByText("建议搜索1")).toBeInTheDocument();
    });
    
    // Press Escape
    await user.keyboard('{Escape}');
    
    // Suggestions should be hidden
    await waitFor(() => {
      expect(screen.queryByText("建议搜索1")).not.toBeInTheDocument();
    });
  });
});