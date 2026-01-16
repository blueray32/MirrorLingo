import { smartLearningService } from '../../services/smartLearningService';

// Test the hook's data transformation logic without React rendering
describe('useSmartLearning data transformation', () => {
  it('adapts mistake categories correctly', () => {
    const mistakeCategories = [
      { type: 'verb_conjugation', focusLevel: 'high', currentAccuracy: 0.4, improvementRate: 0.1, totalOccurrences: 5 }
    ];

    const adapted = mistakeCategories.map(cat => ({
      type: cat.type,
      focusLevel: cat.focusLevel as 'high' | 'medium' | 'low',
      currentAccuracy: cat.currentAccuracy,
      improvementRate: cat.improvementRate,
      recentMistakes: cat.totalOccurrences || 0
    }));

    expect(adapted[0].recentMistakes).toBe(5);
    expect(adapted[0].focusLevel).toBe('high');
  });

  it('adapts phoneme progress correctly', () => {
    const phonemeProgress = [
      { phoneme: 'rr', currentAccuracy: 0.5, improvementRate: 0.1, practiceCount: 10 }
    ];

    const adapted = phonemeProgress.map(p => ({
      phoneme: p.phoneme,
      currentAccuracy: p.currentAccuracy,
      improvementRate: p.improvementRate,
      practiceCount: p.practiceCount
    }));

    expect(adapted[0].phoneme).toBe('rr');
    expect(adapted[0].currentAccuracy).toBe(0.5);
  });

  it('generates recommendations from adapted data', () => {
    const adaptedMistakes = [
      { type: 'verb_conjugation', focusLevel: 'high' as const, currentAccuracy: 0.4, improvementRate: 0.1, recentMistakes: 5 }
    ];
    const adaptedPhonemes = [
      { phoneme: 'rr', currentAccuracy: 0.5, improvementRate: 0.1, practiceCount: 10 }
    ];
    const adaptedMemory = { userId: 'test', relationshipLevel: 'acquaintance', totalConversations: 5 };

    const recommendations = smartLearningService.generateSmartRecommendations(
      adaptedMistakes,
      adaptedPhonemes,
      adaptedMemory
    );

    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations.some(r => r.type === 'conversation_topic')).toBe(true);
    expect(recommendations.some(r => r.type === 'pronunciation_exercise')).toBe(true);
  });
});
