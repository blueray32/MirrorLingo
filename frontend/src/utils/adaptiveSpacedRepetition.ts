import { ReviewItem, PerformanceRating, SpacedRepetitionScheduler } from './spacedRepetition';

export interface AdaptiveParameters {
  easeFactor: number;
  intervalModifier: number;
}

/**
 * Adaptive Spaced Repetition Scheduler
 * Extends SM-2 algorithm with personalized parameters from Letta
 */
export class AdaptiveSpacedRepetitionScheduler extends SpacedRepetitionScheduler {
  private adaptiveParams: AdaptiveParameters;

  constructor(params?: Partial<AdaptiveParameters>) {
    super();
    this.adaptiveParams = {
      easeFactor: params?.easeFactor ?? 2.5,
      intervalModifier: params?.intervalModifier ?? 1.0
    };
  }

  /**
   * Update adaptive parameters (called when Letta sync completes)
   */
  updateParameters(params: Partial<AdaptiveParameters>): void {
    if (params.easeFactor !== undefined) {
      this.adaptiveParams.easeFactor = params.easeFactor;
    }
    if (params.intervalModifier !== undefined) {
      this.adaptiveParams.intervalModifier = params.intervalModifier;
    }
  }

  /**
   * Process review with adaptive parameters
   */
  processReviewAdaptive(item: ReviewItem, rating: PerformanceRating): ReviewItem {
    // Start with base SM-2 calculation
    const baseResult = this.processReview(item, rating);
    
    // Apply adaptive modifications
    const adaptedInterval = Math.round(
      baseResult.interval * this.adaptiveParams.intervalModifier
    );
    
    // Adjust ease factor toward user's optimal
    const adaptedEaseFactor = this.blendEaseFactor(
      baseResult.easeFactor,
      this.adaptiveParams.easeFactor
    );

    // Calculate new next review date
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + adaptedInterval);

    return {
      ...baseResult,
      interval: Math.max(1, adaptedInterval), // Minimum 1 day
      easeFactor: adaptedEaseFactor,
      nextReview
    };
  }

  /**
   * Blend calculated ease factor with user's optimal
   */
  private blendEaseFactor(calculated: number, optimal: number): number {
    // 70% calculated, 30% optimal - gradual adaptation
    return calculated * 0.7 + optimal * 0.3;
  }

  /**
   * Get items due for review, sorted by priority
   */
  getDueItemsAdaptive(items: ReviewItem[]): ReviewItem[] {
    const now = new Date();
    return items
      .filter(item => item.nextReview <= now)
      .sort((a, b) => {
        // Priority: overdue items first, then by ease factor (harder first)
        const aOverdue = now.getTime() - a.nextReview.getTime();
        const bOverdue = now.getTime() - b.nextReview.getTime();
        
        if (aOverdue > 86400000 && bOverdue <= 86400000) return -1;
        if (bOverdue > 86400000 && aOverdue <= 86400000) return 1;
        
        return a.easeFactor - b.easeFactor; // Lower ease = harder = higher priority
      });
  }
}

/**
 * Create scheduler with parameters from API
 */
export function createAdaptiveScheduler(
  params?: Partial<AdaptiveParameters>
): AdaptiveSpacedRepetitionScheduler {
  return new AdaptiveSpacedRepetitionScheduler(params);
}
