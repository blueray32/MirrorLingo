import { useState, useEffect, useCallback } from 'react';

export interface AdaptiveParameters {
  easeFactor: number;
  intervalModifier: number;
  newCardsPerDay: number;
  reviewsPerDay: number;
  optimalTimeOfDay: string;
  optimalSessionLength: number;
  averageAccuracy: number;
  streakDays: number;
  dataPoints: number;
}

interface SessionData {
  itemsReviewed: number;
  correctCount: number;
  averageResponseTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

const DEFAULT_PARAMS: AdaptiveParameters = {
  easeFactor: 2.5,
  intervalModifier: 1.0,
  newCardsPerDay: 20,
  reviewsPerDay: 100,
  optimalTimeOfDay: 'morning',
  optimalSessionLength: 15,
  averageAccuracy: 0,
  streakDays: 0,
  dataPoints: 0
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';
const STORAGE_KEY = 'adaptive_learning_params';

export const useAdaptiveLearning = (userId: string) => {
  const [parameters, setParameters] = useState<AdaptiveParameters>(DEFAULT_PARAMS);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnabled, setIsEnabled] = useState(false);

  // Load parameters on mount
  useEffect(() => {
    const loadParameters = async () => {
      setIsLoading(true);
      
      // Try localStorage first for instant load
      const cached = localStorage.getItem(`${STORAGE_KEY}-${userId}`);
      if (cached) {
        try {
          setParameters(JSON.parse(cached));
        } catch {}
      }

      // Then try API
      try {
        const response = await fetch(`${API_BASE_URL}/api/adaptive-learning/parameters`, {
          headers: { 'x-user-id': userId }
        });
        
        if (response.ok) {
          const data = await response.json();
          setParameters(data.parameters);
          setIsEnabled(true);
          localStorage.setItem(`${STORAGE_KEY}-${userId}`, JSON.stringify(data.parameters));
        }
      } catch {
        // Use cached/default parameters
        setIsEnabled(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadParameters();
  }, [userId]);

  // Record a completed session
  const recordSession = useCallback(async (session: SessionData): Promise<AdaptiveParameters> => {
    const sessionData = {
      ...session,
      userId,
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString()
    };

    // Update local parameters immediately (optimistic)
    const updatedParams = calculateLocalUpdate(parameters, session);
    setParameters(updatedParams);
    localStorage.setItem(`${STORAGE_KEY}-${userId}`, JSON.stringify(updatedParams));

    // Sync to backend if enabled
    if (isEnabled) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/adaptive-learning/record-session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': userId
          },
          body: JSON.stringify(sessionData)
        });

        if (response.ok) {
          const data = await response.json();
          setParameters(data.parameters);
          localStorage.setItem(`${STORAGE_KEY}-${userId}`, JSON.stringify(data.parameters));
          return data.parameters;
        }
      } catch {
        // Keep local update
      }
    }

    return updatedParams;
  }, [userId, parameters, isEnabled]);

  return {
    parameters,
    isLoading,
    isEnabled,
    recordSession
  };
};

// Local parameter calculation when API unavailable
function calculateLocalUpdate(
  current: AdaptiveParameters,
  session: SessionData
): AdaptiveParameters {
  const accuracy = session.itemsReviewed > 0 
    ? session.correctCount / session.itemsReviewed 
    : 0;

  // Running average
  const newDataPoints = current.dataPoints + 1;
  const newAvgAccuracy = (current.averageAccuracy * current.dataPoints + accuracy) / newDataPoints;

  // Adjust ease factor based on session performance
  let easeFactor = current.easeFactor;
  if (accuracy > 0.9) easeFactor = Math.min(2.7, easeFactor + 0.05);
  else if (accuracy < 0.7) easeFactor = Math.max(2.1, easeFactor - 0.05);

  return {
    ...current,
    easeFactor,
    averageAccuracy: Math.round(newAvgAccuracy * 100) / 100,
    dataPoints: newDataPoints
  };
}
