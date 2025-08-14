import { render, screen } from './test-utils';
import { describe, it, expect } from 'vitest';
import { Button, Box, Text } from '@chakra-ui/react';

describe('Basic Chakra UI Components', () => {
  it('should render a basic Button', () => {
    render(<Button>Test Button</Button>);
    expect(screen.getByText('Test Button')).toBeInTheDocument();
  });

  it('should render a basic Box with Text', () => {
    render(
      <Box>
        <Text>Test Text</Text>
      </Box>
    );
    expect(screen.getByText('Test Text')).toBeInTheDocument();
  });
});