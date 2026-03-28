import { useState, useCallback, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { buildCandidateQuery, scoreCandidates } from '../lib/matching'
import type { Profile, Match } from '../types'
import { useAppStore } from '../store/useAppStore'

export function useSwipe() {
  const { currentUser, filters, setActiveMatch } = useAppStore()
  const [candidates, setCandidates] = useState<Profile[]>([])
  const [swipedIds, setSwipedIds] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [newMatch, setNewMatch] = useState<Match | null>(null)

  const fetchCandidates = useCallback(async () => {
    if (!currentUser) return
    setLoading(true)
    const { data } = await buildCandidateQuery(currentUser, filters, swipedIds)
    if (data) {
      const scored = scoreCandidates(currentUser, data as Profile[])
      setCandidates(prev => [...prev, ...scored])
    }
    setLoading(false)
  }, [currentUser, filters, swipedIds])

  useEffect(() => {
    if (currentUser && candidates.length === 0) {
      fetchCandidates()
    }
  }, [currentUser]) // eslint-disable-line react-hooks/exhaustive-deps

  // Listen for new matches
  useEffect(() => {
    if (!currentUser) return

    const channel = supabase
      .channel('new-matches')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `user_a=eq.${currentUser.id}`,
        },
        (payload) => setNewMatch(payload.new as Match)
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `user_b=eq.${currentUser.id}`,
        },
        (payload) => setNewMatch(payload.new as Match)
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [currentUser])

  // Refetch when running low
  useEffect(() => {
    if (candidates.length <= 2 && !loading && currentUser) {
      fetchCandidates()
    }
  }, [candidates.length]) // eslint-disable-line react-hooks/exhaustive-deps

  async function swipe(candidateId: string, direction: 'like' | 'pass' | 'super_like') {
    if (!currentUser) return
    setSwipedIds(prev => [...prev, candidateId])
    setCandidates(prev => prev.filter(c => c.id !== candidateId))

    await supabase.from('swipes').insert({
      swiper_id: currentUser.id,
      swiped_id: candidateId,
      direction,
    })
  }

  function dismissMatch() {
    setNewMatch(null)
    setActiveMatch(null)
  }

  return { candidates, loading, swipe, newMatch, dismissMatch }
}
