import { AdaptiveLearningService } from '../adaptiveLearningService';
import { LettaService } from '../lettaService';
import { DEFAULT_ADAPTIVE_PARAMETERS } from '../../types/adaptiveLearning';

jest.mock('../lettaService');

describe('AdaptiveLearningService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAdaptiveParameters', () => {
    it('returns default parameters when Letta is disabled', async () => {
      (LettaService.isEnabled as jest.Mock).mockReturnValue(false);

      const params = await AdaptiveLearningService.getAdaptiveParameters('user-123');

      expect(params.userId).toBe('user-123');
      expect(params.easeFactor).toBe(DEFAULT_ADAPTIVE_PARAMETERS.easeFactor);
      expect(params.intervalModifier).toBe(DEFAULT_ADAPTIVE_PARAMETERS.intervalModifier);
    });

    it('returns default parameters when Letta errors', async () => {
      (LettaService.isEnabled as jest.Mock).mockReturnValue(true);
      (LettaService.getMemorySummary as jest.Mock).mockRejectedValue(new Error('Letta error'));

      const params = await AdaptiveLearningService.getAdaptiveParameters('user-123');

      expect(params.easeFactor).toBe(DEFAULT_ADAPTIVE_PARAMETERS.easeFactor);
    });
  });

  describe('recordSession', () => {
    it('returns calculated parameters when Letta is disabled', async () => {
      (LettaService.isEnabled as jest.Mock).mockReturnValue(false);

      const session = {
        userId: 'user-123',
        startTime: new Date(),
        endTime: new Date(),
        itemsReviewed: 10,
        correctCount: 9,
        averageResponseTime: 2000,
        difficulty: 'medium' as const
      };

      const params = await AdaptiveLearningService.recordSession('user-123', session);

      expect(params.userId).toBe('user-123');
      expect(params.dataPoints).toBe(1);
    });

    it('calculates higher ease factor for high accuracy', async () => {
      (LettaService.isEnabled as jest.Mock).mockReturnValue(false);

      const session = {
        userId: 'user-123',
        startTime: new Date(),
        endTime: new Date(),
        itemsReviewed: 10,
        correctCount: 10, // 100% accuracy
        averageResponseTime: 1500,
        difficulty: 'easy' as const
      };

      const params = await AdaptiveLearningService.recordSession('user-123', session);

      // With 100% accuracy, ease factor should be >= 2.5
      expect(params.easeFactor).toBeGreaterThanOrEqual(2.5);
    });

    it('calculates lower ease factor for low accuracy', async () => {
      (LettaService.isEnabled as jest.Mock).mockReturnValue(false);

      const session = {
        userId: 'user-123',
        startTime: new Date(),
        endTime: new Date(),
        itemsReviewed: 10,
        correctCount: 5, // 50% accuracy
        averageResponseTime: 5000,
        difficulty: 'hard' as const
      };

      const params = await AdaptiveLearningService.recordSession('user-123', session);

      // With 50% accuracy, ease factor should be <= 2.5
      expect(params.easeFactor).toBeLessThanOrEqual(2.5);
    });

    it('adjusts interval modifier based on response time', async () => {
      (LettaService.isEnabled as jest.Mock).mockReturnValue(false);

      const fastSession = {
        userId: 'user-123',
        startTime: new Date(),
        endTime: new Date(),
        itemsReviewed: 10,
        correctCount: 8,
        averageResponseTime: 1000, // Fast
        difficulty: 'medium' as const
      };

      const params = await AdaptiveLearningService.recordSession('user-123', fastSession);

      // Fast responses should have interval modifier >= 1.0
      expect(params.intervalModifier).toBeGreaterThanOrEqual(1.0);
    });
  });
});
