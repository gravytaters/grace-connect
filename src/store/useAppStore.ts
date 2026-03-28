import { create } from 'zustand'
import type { Profile, FilterState, Match } from '../types'
import { DEFAULT_FILTERS } from '../lib/constants'

interface AppStore {
  currentUser: Profile | null
  filters: FilterState
  activeMatch: Match | null
  setCurrentUser: (profile: Profile | null) => void
  setFilters: (filters: Partial<FilterState>) => void
  setActiveMatch: (match: Match | null) => void
}

export const useAppStore = create<AppStore>((set) => ({
  currentUser: null,
  filters: DEFAULT_FILTERS,
  activeMatch: null,
  setCurrentUser: (profile) => set({ currentUser: profile }),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  setActiveMatch: (match) => set({ activeMatch: match }),
}))
