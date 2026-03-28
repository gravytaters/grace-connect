import { supabase } from './supabase'
import type { Profile, FilterState } from '../types'

export function buildCandidateQuery(currentUser: Profile, filters: FilterState, alreadySwiped: string[]) {
  let query = supabase
    .from('profiles')
    .select('*')
    .neq('id', currentUser.id)
    .eq('is_visible', true)
    .gte('age', filters.minAge)
    .lte('age', filters.maxAge)
    .limit(15)

  // Exclude already-swiped profiles
  if (alreadySwiped.length > 0) {
    query = query.not('id', 'in', `(${alreadySwiped.join(',')})`)
  }

  // Gender-seeking mutual compatibility
  if (currentUser.gender) {
    query = query.contains('seeking', [currentUser.gender])
  }
  if (currentUser.seeking && currentUser.seeking.length > 0) {
    // At least one gender in candidate's gender must be in current user's seeking
    // Supabase: filter where gender overlaps with seeking array
    query = query.in('gender', currentUser.seeking)
  }

  // Optional filters from FilterDrawer
  if (filters.denominations.length > 0) {
    query = query.in('denomination', filters.denominations)
  }
  if (filters.requiredBadges.length > 0) {
    query = query.contains('affirmation_badges', filters.requiredBadges)
  }
  if (filters.churchInvolvement.length > 0) {
    query = query.in('church_involvement', filters.churchInvolvement)
  }

  return query
}

export function scoreCandidates(current: Profile, candidates: Profile[]): Profile[] {
  return candidates
    .map(c => ({ ...c, _score: computeScore(current, c) }))
    .sort((a: Profile & { _score?: number }, b: Profile & { _score?: number }) => (b._score ?? 0) - (a._score ?? 0))
}

function computeScore(a: Profile, b: Profile): number {
  let score = 0

  if (a.denomination && a.denomination === b.denomination) score += 30

  const sharedBadges = a.affirmation_badges.filter(badge => b.affirmation_badges.includes(badge))
  score += sharedBadges.length * 10

  if (a.church_involvement && a.church_involvement === b.church_involvement) score += 15

  score += Object.keys(b.theological_prompts).length * 5

  if (b.photo_urls.length > 1) score += 10

  return score
}
