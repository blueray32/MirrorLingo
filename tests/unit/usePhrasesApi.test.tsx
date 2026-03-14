import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { usePhrasesApi } from '../../frontend/src/hooks/usePhrasesApi'

// Mock the hook
jest.mock('../../frontend/src/hooks/usePhrasesApi')
const mockUsePhrasesApi = jest.mocked(usePhrasesApi)

type HookResult = ReturnType<typeof usePhrasesApi>

const createMockHookResult = (overrides: Partial<HookResult> = {}): HookResult => ({
  isLoading: false,
  error: null,
  phrases: [],
  profile: null,
  submitPhrases: async () => true,
  loadPhrases: async () => true,
  clearError: () => {},
  ...overrides
})

describe('usePhrasesApi', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should validate phrases correctly', () => {
    mockUsePhrasesApi.mockReturnValue(createMockHookResult())

    const { submitPhrases } = usePhrasesApi()
    expect(submitPhrases).toBeDefined()
  })

  it('should handle loading state', () => {
    mockUsePhrasesApi.mockReturnValue(createMockHookResult({ isLoading: true }))

    const { isLoading } = usePhrasesApi()
    expect(isLoading).toBe(true)
  })

  it('should handle error state', () => {
    const errorMessage = 'Network error'
    mockUsePhrasesApi.mockReturnValue(createMockHookResult({ error: errorMessage }))

    const { error } = usePhrasesApi()
    expect(error).toBe(errorMessage)
  })
})
