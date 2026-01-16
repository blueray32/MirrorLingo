import { 
  AdaptiveSpacedRepetitionScheduler, 
  createAdaptiveScheduler 
} from '../adaptiveSpacedRepetition';
import { ReviewItem, PerformanceRating } from '../spacedRepetition';

describe('AdaptiveSpacedRepetitionScheduler', () => {
  const createTestItem = (overrides?: Partial<ReviewItem>): ReviewItem => ({
    id: 'test-1',
    content: 'Hello',
    translation: 'Hola',
    easeFactor: 2.5,
    interval: 1,
    repetitions: 0,
    nextReview: new Date(),
    createdAt: new Date(),
    lastReviewed: null,
    ...overrides
  });

  describe('processReviewAdaptive', () => {
    it('applies interval modifier to calculated interval', () => {
      const scheduler = createAdaptiveScheduler({ intervalModifier: 1.2 });
      const item = createTestItem({ interval: 10, repetitions: 3 });

      const result = scheduler.processReviewAdaptive(item, PerformanceRating.GOOD);

      // Interval should be modified by 1.2x
      expect(result.interval).toBeGreaterThan(10);
    });

    it('blends ease factor with optimal', () => {
      const scheduler = createAdaptiveScheduler({ easeFactor: 2.7 });
      const item = createTestItem({ easeFactor: 2.3 });

      const result = scheduler.processReviewAdaptive(item, PerformanceRating.GOOD);

      // Should be between calculated and optimal
      expect(result.easeFactor).toBeGreaterThan(2.3);
      expect(result.easeFactor).toBeLessThan(2.7);
    });

    it('ensures minimum interval of 1 day', () => {
      const scheduler = createAdaptiveScheduler({ intervalModifier: 0.1 });
      const item = createTestItem({ interval: 1 });

      const result = scheduler.processReviewAdaptive(item, PerformanceRating.AGAIN);

      expect(result.interval).toBeGreaterThanOrEqual(1);
    });
  });

  describe('updateParameters', () => {
    it('updates ease factor', () => {
      const scheduler = createAdaptiveScheduler({ easeFactor: 2.5 });
      scheduler.updateParameters({ easeFactor: 2.8 });

      const item = createTestItem();
      const result = scheduler.processReviewAdaptive(item, PerformanceRating.GOOD);

      // New ease factor should influence result
      expect(result.easeFactor).toBeGreaterThan(2.5);
    });

    it('updates interval modifier', () => {
      const scheduler = createAdaptiveScheduler({ intervalModifier: 1.0 });
      scheduler.updateParameters({ intervalModifier: 1.5 });

      const item = createTestItem({ interval: 10, repetitions: 3 });
      const result = scheduler.processReviewAdaptive(item, PerformanceRating.GOOD);

      expect(result.interval).toBeGreaterThan(10);
    });
  });

  describe('getDueItemsAdaptive', () => {
    it('returns only due items', () => {
      const scheduler = createAdaptiveScheduler();
      const now = new Date();
      const yesterday = new Date(now.getTime() - 86400000);
      const tomorrow = new Date(now.getTime() + 86400000);

      const items = [
        createTestItem({ id: '1', nextReview: yesterday }),
        createTestItem({ id: '2', nextReview: tomorrow }),
        createTestItem({ id: '3', nextReview: now })
      ];

      const due = scheduler.getDueItemsAdaptive(items);

      expect(due.length).toBe(2);
      expect(due.map(i => i.id)).toContain('1');
      expect(due.map(i => i.id)).toContain('3');
    });

    it('prioritizes harder items (lower ease factor)', () => {
      const scheduler = createAdaptiveScheduler();
      const now = new Date();

      const items = [
        createTestItem({ id: 'easy', nextReview: now, easeFactor: 2.8 }),
        createTestItem({ id: 'hard', nextReview: now, easeFactor: 2.1 })
      ];

      const due = scheduler.getDueItemsAdaptive(items);

      expect(due[0].id).toBe('hard');
    });
  });
});

describe('createAdaptiveScheduler', () => {
  it('creates scheduler with default parameters', () => {
    const scheduler = createAdaptiveScheduler();
    expect(scheduler).toBeInstanceOf(AdaptiveSpacedRepetitionScheduler);
  });

  it('creates scheduler with custom parameters', () => {
    const scheduler = createAdaptiveScheduler({ 
      easeFactor: 2.8, 
      intervalModifier: 1.3 
    });
    expect(scheduler).toBeInstanceOf(AdaptiveSpacedRepetitionScheduler);
  });
});
