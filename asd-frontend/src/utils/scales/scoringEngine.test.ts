import { describe, it, expect } from 'vitest';
import { ScoringEngine } from './scoringEngine';
import type { ScaleResponse } from '@/data/scales/types';

describe('ScoringEngine', () => {
  describe('calculateScores', () => {
    it('should calculate CARS scale scores correctly', () => {
      // Provide responses for all 15 questions
      const responses: ScaleResponse[] = Array.from({length: 15}, (_, i) => ({
        questionId: `cars_${String(i + 1).padStart(2, '0')}`,
        value: 2.0
      }));

      const result = ScoringEngine.calculateScores('cars', responses);
      
      expect(result).toBeTruthy();
      expect(result?.scaleId).toBe('cars');
      expect(result?.scores['总分']).toBe(30); // 15 questions × 2.0 = 30
      expect(result?.responses).toEqual(responses);
      expect(result?.completedAt).toBeInstanceOf(Date);
    });

    it('should calculate ADOS scale scores correctly', () => {
      const responses: ScaleResponse[] = [
        { questionId: 'ados_01', value: 1 },
        { questionId: 'ados_02', value: 2 },
        { questionId: 'ados_03', value: 1 },
        { questionId: 'ados_04', value: 2 }
      ];

      const result = ScoringEngine.calculateScores('ados', responses);
      
      expect(result).toBeTruthy();
      expect(result?.scores['社交互动得分']).toBe(3); // ados_01 + ados_02 = 1 + 2
      expect(result?.scores['交流得分']).toBe(1); // ados_03 = 1
      expect(result?.scores['重复行为得分']).toBe(2); // ados_04 = 2
      expect(result?.scores['总分']).toBe(6); // 1 + 2 + 1 + 2
    });

    it('should calculate M-CHAT scale scores correctly', () => {
      const responses: ScaleResponse[] = [
        { questionId: 'mchat_01', value: 0 },
        { questionId: 'mchat_02', value: 1 },
        { questionId: 'mchat_03', value: 1 },
        { questionId: 'mchat_04', value: 0 },
        { questionId: 'mchat_05', value: 1 },
        { questionId: 'mchat_06', value: 1 },
        { questionId: 'mchat_07', value: 0 },
        { questionId: 'mchat_08', value: 1 },
        { questionId: 'mchat_09', value: 0 },
        { questionId: 'mchat_10', value: 1 }
      ];

      const result = ScoringEngine.calculateScores('mchat', responses);
      
      expect(result).toBeTruthy();
      expect(result?.scores['风险总分']).toBe(6); // Count of 1s in responses
    });

    it('should generate appropriate interpretations for CARS scores', () => {
      // Test low score (non-autism range) - provide all 15 responses
      const lowResponses: ScaleResponse[] = Array.from({length: 15}, (_, i) => ({
        questionId: `cars_${String(i + 1).padStart(2, '0')}`,
        value: 1
      }));

      const lowResult = ScoringEngine.calculateScores('cars', lowResponses);
      expect(lowResult?.interpretations[0]?.level).toBe('非孤独症');

      // Test high score (severe autism range) - provide all 15 responses
      const highResponses: ScaleResponse[] = Array.from({length: 15}, (_, i) => ({
        questionId: `cars_${String(i + 1).padStart(2, '0')}`,
        value: 4
      }));

      const highResult = ScoringEngine.calculateScores('cars', highResponses);
      expect(highResult?.interpretations[0]?.level).toBe('重度孤独症');
    });

    it('should throw error for missing required responses', () => {
      const incompleteResponses: ScaleResponse[] = [
        { questionId: 'cars_01', value: 2 }
        // Missing other required responses
      ];

      expect(() => {
        ScoringEngine.calculateScores('cars', incompleteResponses);
      }).toThrow('Missing responses for required questions');
    });

    it('should return null for invalid scale ID', () => {
      const responses: ScaleResponse[] = [
        { questionId: 'invalid_01', value: 1 }
      ];

      const result = ScoringEngine.calculateScores('invalid_scale', responses);
      expect(result).toBeNull();
    });
  });

  describe('validateResponse', () => {
    it('should validate CARS responses correctly', () => {
      expect(ScoringEngine.validateResponse('cars', 'cars_01', 1)).toBe(true);
      expect(ScoringEngine.validateResponse('cars', 'cars_01', 2.5)).toBe(true);
      expect(ScoringEngine.validateResponse('cars', 'cars_01', 4)).toBe(true);
      expect(ScoringEngine.validateResponse('cars', 'cars_01', 5)).toBe(false); // Invalid value
      expect(ScoringEngine.validateResponse('cars', 'invalid_question', 1)).toBe(false); // Invalid question
    });

    it('should validate M-CHAT responses correctly', () => {
      expect(ScoringEngine.validateResponse('mchat', 'mchat_01', 0)).toBe(true);
      expect(ScoringEngine.validateResponse('mchat', 'mchat_01', 1)).toBe(true);
      expect(ScoringEngine.validateResponse('mchat', 'mchat_01', 2)).toBe(false); // Invalid value for M-CHAT
    });
  });

  describe('getScoreBreakdown', () => {
    it('should provide score breakdown with percentages', () => {
      // Provide responses for all 15 questions
      const responses: ScaleResponse[] = Array.from({length: 15}, (_, i) => ({
        questionId: `cars_${String(i + 1).padStart(2, '0')}`,
        value: 2.0
      }));

      const result = ScoringEngine.calculateScores('cars', responses);
      expect(result).toBeTruthy();

      if (result) {
        const breakdown = ScoringEngine.getScoreBreakdown(result);
        expect(breakdown).toHaveLength(1); // CARS has 1 scoring rule
        expect(breakdown[0].name).toBe('总分');
        expect(breakdown[0].score).toBe(30); // 15 questions × 2.0 = 30
        expect(breakdown[0].maxScore).toBe(60);
        expect(breakdown[0].percentage).toBe(50); // 30/60 * 100 = 50
      }
    });
  });

  describe('getQuestionById', () => {
    it('should retrieve question by ID', () => {
      const question = ScoringEngine.getQuestionById('cars', 'cars_01');
      expect(question).toBeTruthy();
      expect(question?.id).toBe('cars_01');
      expect(question?.text).toBe('与人的关系');
    });

    it('should return undefined for invalid question ID', () => {
      const question = ScoringEngine.getQuestionById('cars', 'invalid_question');
      expect(question).toBeUndefined();
    });

    it('should return undefined for invalid scale ID', () => {
      const question = ScoringEngine.getQuestionById('invalid_scale', 'cars_01');
      expect(question).toBeUndefined();
    });
  });
});