// Adaptive learning types for Letta-based personalization

export interface LearningSession {
  sessionId: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  itemsReviewed: number;
  correctCount: number;
  averageResponseTime: number; // ms
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface AdaptiveParameters {
  userId: string;
  // SM-2 algorithm adjustments
  easeFactor: number;        // Base ease factor (default 2.5)
  intervalModifier: number;  // Multiplier for intervals (default 1.0)
  newCardsPerDay: number;    // Recommended new cards
  reviewsPerDay: number;     // Recommended reviews
  
  // Optimal learning conditions
  optimalTimeOfDay: string;  // e.g., "morning", "afternoon", "evening"
  optimalSessionLength: number; // minutes
  
  // Performance tracking
  averageAccuracy: number;
  averageResponseTime: number;
  streakDays: number;
  
  // Last updated
  lastUpdated: Date;
  dataPoints: number; // Number of sessions analyzed
}

export interface PerformanceDataPoint {
  timestamp: Date;
  accuracy: number;
  responseTime: number;
  sessionLength: number;
  timeOfDay: string;
  itemCount: number;
}

export interface AdaptiveLearningData {
  userId: string;
  parameters: AdaptiveParameters;
  recentSessions: LearningSession[];
  performanceHistory: PerformanceDataPoint[];
  lastSyncTimestamp: Date;
}

export const DEFAULT_ADAPTIVE_PARAMETERS: Omit<AdaptiveParameters, 'userId'> = {
  easeFactor: 2.5,
  intervalModifier: 1.0,
  newCardsPerDay: 20,
  reviewsPerDay: 100,
  optimalTimeOfDay: 'morning',
  optimalSessionLength: 15,
  averageAccuracy: 0,
  averageResponseTime: 0,
  streakDays: 0,
  lastUpdated: new Date(),
  dataPoints: 0
};
