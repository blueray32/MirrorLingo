import { LettaService } from './lettaService';
import { 
  AdaptiveParameters, 
  AdaptiveLearningData, 
  LearningSession,
  PerformanceDataPoint,
  DEFAULT_ADAPTIVE_PARAMETERS 
} from '../types/adaptiveLearning';

export class AdaptiveLearningService {
  private static readonly MEMORY_BLOCK_LABEL = 'adaptive_learning';
  private static readonly MAX_HISTORY_POINTS = 100;

  static async getAdaptiveParameters(userId: string): Promise<AdaptiveParameters> {
    if (!LettaService.isEnabled()) {
      return { userId, ...DEFAULT_ADAPTIVE_PARAMETERS };
    }

    try {
      const data = await this.getLearningData(userId);
      return data?.parameters || { userId, ...DEFAULT_ADAPTIVE_PARAMETERS };
    } catch (error) {
      console.error('Error getting adaptive parameters:', error);
      return { userId, ...DEFAULT_ADAPTIVE_PARAMETERS };
    }
  }

  static async recordSession(
    userId: string,
    session: Omit<LearningSession, 'sessionId'>
  ): Promise<AdaptiveParameters> {
    const fullSession: LearningSession = {
      ...session,
      sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    if (!LettaService.isEnabled()) {
      // Calculate parameters from this single session
      const performancePoint: PerformanceDataPoint = {
        timestamp: fullSession.startTime,
        accuracy: fullSession.itemsReviewed > 0 
          ? fullSession.correctCount / fullSession.itemsReviewed 
          : 0,
        responseTime: fullSession.averageResponseTime,
        sessionLength: fullSession.endTime 
          ? (fullSession.endTime.getTime() - fullSession.startTime.getTime()) / 60000 
          : 0,
        timeOfDay: this.getTimeOfDay(fullSession.startTime),
        itemCount: fullSession.itemsReviewed
      };
      return this.calculateParameters(userId, [fullSession], [performancePoint]);
    }

    try {
      const existingData = await this.getLearningData(userId);
      
      const recentSessions = [
        fullSession,
        ...(existingData?.recentSessions || []).slice(0, 19) // Keep last 20 sessions
      ];

      const performancePoint: PerformanceDataPoint = {
        timestamp: fullSession.startTime,
        accuracy: fullSession.itemsReviewed > 0 
          ? fullSession.correctCount / fullSession.itemsReviewed 
          : 0,
        responseTime: fullSession.averageResponseTime,
        sessionLength: fullSession.endTime 
          ? (fullSession.endTime.getTime() - fullSession.startTime.getTime()) / 60000 
          : 0,
        timeOfDay: this.getTimeOfDay(fullSession.startTime),
        itemCount: fullSession.itemsReviewed
      };

      const performanceHistory = [
        performancePoint,
        ...(existingData?.performanceHistory || []).slice(0, this.MAX_HISTORY_POINTS - 1)
      ];

      const newParameters = this.calculateParameters(userId, recentSessions, performanceHistory);

      const newData: AdaptiveLearningData = {
        userId,
        parameters: newParameters,
        recentSessions,
        performanceHistory,
        lastSyncTimestamp: new Date()
      };

      await this.saveLearningData(userId, newData);
      return newParameters;

    } catch (error) {
      console.error('Error recording session:', error);
      return { userId, ...DEFAULT_ADAPTIVE_PARAMETERS };
    }
  }

  private static calculateParameters(
    userId: string,
    sessions: LearningSession[],
    history: PerformanceDataPoint[]
  ): AdaptiveParameters {
    if (history.length === 0) {
      return { userId, ...DEFAULT_ADAPTIVE_PARAMETERS, dataPoints: 0 };
    }

    // Calculate averages
    const avgAccuracy = history.reduce((sum, p) => sum + p.accuracy, 0) / history.length;
    const avgResponseTime = history.reduce((sum, p) => sum + p.responseTime, 0) / history.length;
    const avgSessionLength = history.reduce((sum, p) => sum + p.sessionLength, 0) / history.length;

    // Find optimal time of day (highest accuracy)
    const timeGroups = this.groupByTimeOfDay(history);
    const optimalTimeOfDay = this.findOptimalTime(timeGroups);

    // Adjust ease factor based on accuracy
    let easeFactor = 2.5;
    if (avgAccuracy > 0.9) easeFactor = 2.7;      // Doing great, increase intervals
    else if (avgAccuracy > 0.8) easeFactor = 2.5; // Good, standard
    else if (avgAccuracy > 0.7) easeFactor = 2.3; // Struggling, shorter intervals
    else easeFactor = 2.1;                         // Needs more practice

    // Adjust interval modifier based on response time
    let intervalModifier = 1.0;
    if (avgResponseTime < 2000) intervalModifier = 1.1;      // Fast responses
    else if (avgResponseTime > 5000) intervalModifier = 0.9; // Slow responses

    // Calculate streak
    const streakDays = this.calculateStreak(sessions);

    return {
      userId,
      easeFactor,
      intervalModifier,
      newCardsPerDay: Math.round(20 * (avgAccuracy > 0.8 ? 1.2 : 0.8)),
      reviewsPerDay: Math.round(100 * intervalModifier),
      optimalTimeOfDay,
      optimalSessionLength: Math.round(avgSessionLength) || 15,
      averageAccuracy: Math.round(avgAccuracy * 100) / 100,
      averageResponseTime: Math.round(avgResponseTime),
      streakDays,
      lastUpdated: new Date(),
      dataPoints: history.length
    };
  }

  private static getTimeOfDay(date: Date): string {
    const hour = date.getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  }

  private static groupByTimeOfDay(history: PerformanceDataPoint[]): Map<string, number[]> {
    const groups = new Map<string, number[]>();
    history.forEach(p => {
      const existing = groups.get(p.timeOfDay) || [];
      existing.push(p.accuracy);
      groups.set(p.timeOfDay, existing);
    });
    return groups;
  }

  private static findOptimalTime(groups: Map<string, number[]>): string {
    let bestTime = 'morning';
    let bestAccuracy = 0;

    groups.forEach((accuracies, time) => {
      const avg = accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
      if (avg > bestAccuracy) {
        bestAccuracy = avg;
        bestTime = time;
      }
    });

    return bestTime;
  }

  private static calculateStreak(sessions: LearningSession[]): number {
    if (sessions.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sessionDates = sessions
      .map(s => {
        const d = new Date(s.startTime);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
      .filter((v, i, a) => a.indexOf(v) === i) // unique dates
      .sort((a, b) => b - a); // newest first

    let streak = 0;
    let expectedDate = today.getTime();

    for (const date of sessionDates) {
      if (date === expectedDate || date === expectedDate - 86400000) {
        streak++;
        expectedDate = date - 86400000;
      } else {
        break;
      }
    }

    return streak;
  }

  private static async getLearningData(userId: string): Promise<AdaptiveLearningData | null> {
    try {
      // Use Letta memory to retrieve data
      const memoryData = await LettaService.getMemorySummary();
      // In production, would parse actual memory block data
      return null;
    } catch {
      return null;
    }
  }

  private static async saveLearningData(
    userId: string, 
    data: AdaptiveLearningData
  ): Promise<boolean> {
    try {
      // Save to Letta memory block
      await LettaService.syncLearnerProfile({
        name: userId,
        nativeLanguage: 'English',
        targetLanguage: 'Spanish',
        tone: 'adaptive',
        formality: 'adaptive',
        patterns: [],
        learningSince: new Date().toISOString(),
        preferredTopics: []
      });
      return true;
    } catch {
      return false;
    }
  }
}
