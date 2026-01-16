import { SmartLearningService, SmartRecommendation } from '../smartLearningService';

describe('SmartLearningService', () => {
  let service: SmartLearningService;

  beforeEach(() => {
    service = new SmartLearningService();
  });

  describe('generateSmartRecommendations', () => {
    it('returns empty array when no data provided', () => {
      const result = service.generateSmartRecommendations([], [], null);
      expect(result).toEqual([]);
    });

    it('suggests conversation topics for high-focus grammar mistakes', () => {
      const mistakes = [
        { type: 'verb_conjugation', focusLevel: 'high' as const, currentAccuracy: 0.4, improvementRate: 0.1, recentMistakes: 5 }
      ];

      const result = service.generateSmartRecommendations(mistakes, [], null);

      expect(result.some(r => r.type === 'conversation_topic')).toBe(true);
      expect(result.some(r => r.conversationTopic === 'Daily Routine')).toBe(true);
    });

    it('suggests pronunciation exercises for weak phonemes', () => {
      const phonemes = [
        { phoneme: 'rr', currentAccuracy: 0.5, improvementRate: 0.05, practiceCount: 10 }
      ];

      const result = service.generateSmartRecommendations([], phonemes, null);

      expect(result.some(r => r.type === 'pronunciation_exercise')).toBe(true);
      expect(result.some(r => r.targetPhonemes?.includes('rr'))).toBe(true);
    });

    it('suggests integrated practice when both grammar and pronunciation issues exist', () => {
      const mistakes = [
        { type: 'gender_agreement', focusLevel: 'high' as const, currentAccuracy: 0.5, improvementRate: 0.1, recentMistakes: 3 }
      ];
      const phonemes = [
        { phoneme: 'ñ', currentAccuracy: 0.6, improvementRate: 0.05, practiceCount: 5 }
      ];

      const result = service.generateSmartRecommendations(mistakes, phonemes, null);

      expect(result.some(r => r.type === 'integrated_practice')).toBe(true);
    });

    it('sorts recommendations by priority (high first)', () => {
      const mistakes = [
        { type: 'verb_conjugation', focusLevel: 'high' as const, currentAccuracy: 0.4, improvementRate: 0.1, recentMistakes: 5 },
        { type: 'prepositions', focusLevel: 'high' as const, currentAccuracy: 0.5, improvementRate: 0.1, recentMistakes: 3 }
      ];
      const phonemes = [
        { phoneme: 'rr', currentAccuracy: 0.5, improvementRate: 0.05, practiceCount: 10 }
      ];

      const result = service.generateSmartRecommendations(mistakes, phonemes, null);

      const priorities = result.map(r => r.priority);
      const highCount = priorities.filter(p => p === 'high').length;
      
      // High priority items should come first
      expect(priorities.slice(0, highCount).every(p => p === 'high')).toBe(true);
    });

    it('limits grammar topic suggestions to 2', () => {
      const mistakes = [
        { type: 'verb_conjugation', focusLevel: 'high' as const, currentAccuracy: 0.4, improvementRate: 0.1, recentMistakes: 5 },
        { type: 'gender_agreement', focusLevel: 'high' as const, currentAccuracy: 0.4, improvementRate: 0.1, recentMistakes: 5 },
        { type: 'ser_vs_estar', focusLevel: 'high' as const, currentAccuracy: 0.4, improvementRate: 0.1, recentMistakes: 5 }
      ];

      const result = service.generateSmartRecommendations(mistakes, [], null);
      const topicRecs = result.filter(r => r.type === 'conversation_topic');

      expect(topicRecs.length).toBeLessThanOrEqual(2);
    });

    it('ignores low-focus grammar mistakes for topic suggestions', () => {
      const mistakes = [
        { type: 'verb_conjugation', focusLevel: 'low' as const, currentAccuracy: 0.8, improvementRate: 0.1, recentMistakes: 1 }
      ];

      const result = service.generateSmartRecommendations(mistakes, [], null);
      const topicRecs = result.filter(r => r.type === 'conversation_topic');

      expect(topicRecs.length).toBe(0);
    });

    it('ignores phonemes with accuracy >= 0.7', () => {
      const phonemes = [
        { phoneme: 'rr', currentAccuracy: 0.75, improvementRate: 0.05, practiceCount: 20 }
      ];

      const result = service.generateSmartRecommendations([], phonemes, null);
      const pronRecs = result.filter(r => r.type === 'pronunciation_exercise');

      expect(pronRecs.length).toBe(0);
    });
  });
});
