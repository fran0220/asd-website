import type { Scale, ScaleResponse, ScaleResult } from '@/data/scales/types';
import { getScale } from '@/data/scales';

export class ScoringEngine {
  static calculateScores(scaleId: string, responses: ScaleResponse[]): ScaleResult | null {
    const scale = getScale(scaleId);
    if (!scale) {
      console.error(`Scale with id ${scaleId} not found`);
      return null;
    }

    // Convert responses to a map for easier access
    const responseMap: Record<string, number> = {};
    responses.forEach(response => {
      responseMap[response.questionId] = response.value;
    });

    // Validate all required questions are answered
    const missingResponses = scale.questions
      .filter(q => q.required)
      .filter(q => !(q.id in responseMap));
    
    if (missingResponses.length > 0) {
      throw new Error(`Missing responses for required questions: ${missingResponses.map(q => q.id).join(', ')}`);
    }

    // Calculate scores using the scale's scoring rules
    const scores: Record<string, number> = {};
    scale.scoringRules.forEach(rule => {
      try {
        scores[rule.name] = rule.calculation(responseMap);
      } catch (error) {
        console.error(`Error calculating score for ${rule.name}:`, error);
        scores[rule.name] = 0;
      }
    });

    // Generate interpretations based on scores
    const interpretations = this.generateInterpretations(scale, scores);

    return {
      scaleId,
      responses,
      scores,
      interpretations,
      completedAt: new Date()
    };
  }

  private static generateInterpretations(scale: Scale, scores: Record<string, number>) {
    const interpretations: Array<{
      level: string;
      description: string;
      recommendations: string[];
    }> = [];

    // Use the primary score (usually "总分" or first scoring rule) for interpretation
    const primaryScoreName = scale.scoringRules.find(rule => 
      rule.name === '总分' || rule.name === '风险总分'
    )?.name || scale.scoringRules[0]?.name;

    if (!primaryScoreName || !(primaryScoreName in scores)) {
      return interpretations;
    }

    const primaryScore = scores[primaryScoreName];

    // Find the appropriate interpretation range
    const matchingRange = scale.interpretationRanges.find(range => 
      primaryScore >= range.minScore && primaryScore <= range.maxScore
    );

    if (matchingRange) {
      interpretations.push({
        level: matchingRange.level,
        description: matchingRange.description,
        recommendations: matchingRange.recommendations
      });
    }

    return interpretations;
  }

  static validateResponse(scaleId: string, questionId: string, value: number): boolean {
    const scale = getScale(scaleId);
    if (!scale) return false;

    const question = scale.questions.find(q => q.id === questionId);
    if (!question) return false;

    // Check if the value is one of the valid options
    return question.options.some(option => option.value === value);
  }

  static getQuestionById(scaleId: string, questionId: string) {
    const scale = getScale(scaleId);
    return scale?.questions.find(q => q.id === questionId);
  }

  static getScoreBreakdown(result: ScaleResult): Array<{
    name: string;
    score: number;
    maxScore: number;
    percentage: number;
  }> {
    const scale = getScale(result.scaleId);
    if (!scale) return [];

    return scale.scoringRules.map(rule => ({
      name: rule.name,
      score: result.scores[rule.name] || 0,
      maxScore: rule.maxScore,
      percentage: Math.round(((result.scores[rule.name] || 0) / rule.maxScore) * 100)
    }));
  }
}