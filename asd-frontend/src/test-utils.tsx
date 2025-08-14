import { render } from '@testing-library/react';
import { ChakraProvider, createSystem, defaultConfig } from '@chakra-ui/react';
import type { ReactElement } from 'react';

const system = createSystem(defaultConfig);

// Custom render function that includes ChakraProvider
const customRender = (ui: ReactElement, options = {}) => {
  return render(ui, {
    wrapper: ({ children }) => (
      <ChakraProvider value={system}>
        {children}
      </ChakraProvider>
    ),
    ...options,
  });
};

export * from '@testing-library/react';
export { customRender as render };