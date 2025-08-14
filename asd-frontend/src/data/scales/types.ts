export interface ScaleOption {
  value: number;
  label: string;
  description?: string;
}

export interface ScaleQuestion {
  id: string;
  text: string;
  description?: string;
  options: ScaleOption[];
  required: boolean;
}

export interface ScoringRule {
  name: string;
  description: string;
  calculation: (responses: Record<string, number>) => number;
  maxScore: number;
  minScore: number;
}

export interface InterpretationRange {
  minScore: number;
  maxScore: number;
  level: string;
  description: string;
  recommendations: string[];
}

export interface ScaleMetadata {
  id: string;
  name: string;
  fullName: string;
  description: string;
  ageRange: string;
  duration: string;
  version: string;
  author: string;
  purpose: string;
}

export interface Scale {
  metadata: ScaleMetadata;
  questions: ScaleQuestion[];
  scoringRules: ScoringRule[];
  interpretationRanges: InterpretationRange[];
}

export interface ScaleResponse {
  questionId: string;
  value: number;
}

export interface ScaleResult {
  scaleId: string;
  responses: ScaleResponse[];
  scores: Record<string, number>;
  interpretations: {
    level: string;
    description: string;
    recommendations: string[];
  }[];
  completedAt: Date;
}