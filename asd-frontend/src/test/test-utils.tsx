import { render, RenderOptions } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactElement, ReactNode } from 'react';
import { system } from '../styles/theme';
import { ColorModeProvider } from '../components/ui/color-mode';

// Create a minimal test QueryClient
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});

// Custom test provider that wraps components with necessary providers
interface TestProviderProps {
  children: ReactNode;
  queryClient?: QueryClient;
}

function TestProvider({ children, queryClient }: TestProviderProps) {
  const client = queryClient || createTestQueryClient();
  
  return (
    <QueryClientProvider client={client}>
      <ChakraProvider value={system}>
        <ColorModeProvider defaultTheme="light" enableSystem={false}>
          {children}
        </ColorModeProvider>
      </ChakraProvider>
    </QueryClientProvider>
  );
}

// Custom render function that includes providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  queryClient?: QueryClient;
}

const customRender = (
  ui: ReactElement,
  options: CustomRenderOptions = {}
) => {
  const { queryClient, ...renderOptions } = options;
  
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <TestProvider queryClient={queryClient}>
      {children}
    </TestProvider>
  );
  
  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Re-export everything from testing library
export * from '@testing-library/react';

// Override render method
export { customRender as render };

// Export test utilities
export { createTestQueryClient, TestProvider };