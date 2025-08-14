import { render, screen } from './test-utils';
import { describe, it, expect, vi } from 'vitest';
import { 
  Card, 
  Stack, 
  Text, 
  Button, 
  Badge 
} from '@chakra-ui/react';

describe('CourseCard Component Debug', () => {
  it('should render individual Chakra components', () => {
    render(
      <Card.Root>
        <Card.Body>
          <Stack direction="column">
            <Stack direction="row">
              <Text>Test Title</Text>
              <Badge colorPalette="green">Test Badge</Badge>
            </Stack>
          </Stack>
        </Card.Body>
        <Card.Footer>
          <Button>Test Button</Button>
        </Card.Footer>
      </Card.Root>
    );
    
    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Badge')).toBeInTheDocument();
    expect(screen.getByText('Test Button')).toBeInTheDocument();
  });
});