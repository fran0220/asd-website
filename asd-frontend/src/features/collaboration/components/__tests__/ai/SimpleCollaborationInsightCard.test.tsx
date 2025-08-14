import { describe, it, expect } from 'vitest';
import { render, screen } from '../../../../test-utils';
import { VStack, Heading, Text } from '@chakra-ui/react';
import type { AICollaborationInsight } from '../../types';

// Simple test component to verify basic rendering works
const SimpleInsightCard = ({ insight }: { insight: AICollaborationInsight }) => (
  <VStack>
    <Heading>协作洞察概览</Heading>
    <Text>{insight.summary}</Text>
  </VStack>
);

describe('SimpleCollaborationInsightCard', () => {
  const mockInsight: AICollaborationInsight = {
    summary: 'Test collaboration analysis summary showing good progress',
    keyFindings: [
      'Team communication is effective with regular interactions',
      'Course completion rate is above average at 85%',
    ],
    progressStatus: 'on-track',
    collaborationHealth: {
      communicationScore: 85,
      engagementLevel: 78,
      goalAlignment: 92,
      overallHealth: 85,
    },
    trends: {
      activityTrend: 'increasing',
      engagementTrend: 'improving',
      completionTrend: 'on-time',
    },
  };

  it('renders basic insight content', () => {
    render(<SimpleInsightCard insight={mockInsight} />);

    // Check header and content
    expect(screen.getByRole('heading', { name: /协作洞察概览/i })).toBeInTheDocument();
    expect(screen.getByText(mockInsight.summary)).toBeInTheDocument();
  });
});