import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { MatchPreview, Profile } from '../types'
import { useAppStore } from '../store/useAppStore'

export function useMatches() {
  const { currentUser } = useAppStore()
  const [matches, setMatches] = useState<MatchPreview[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentUser) return
    fetchMatches()
  }, [currentUser])

  async function fetchMatches() {
    if (!currentUser) return
    setLoading(true)

    // Fetch all matches for the current user
    const { data: matchData } = await supabase
      .from('matches')
      .select('*')
      .or(`user_a.eq.${currentUser.id},user_b.eq.${currentUser.id}`)
      .eq('is_active', true)
      .order('matched_at', { ascending: false })

    if (!matchData) {
      setLoading(false)
      return
    }

    // Fetch the other user's profile for each match
    const enriched: MatchPreview[] = await Promise.all(
      matchData.map(async (m) => {
        const otherId = m.user_a === currentUser.id ? m.user_b : m.user_a
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', otherId)
          .single()

        // Fetch last message
        const { data: lastMsgData } = await supabase
          .from('messages')
          .select('content, created_at, sender_id')
          .eq('match_id', m.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()

        // Count unread
        const { count } = await supabase
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('match_id', m.id)
          .is('read_at', null)
          .neq('sender_id', currentUser.id)

        return {
          match_id: m.id,
          user_a: m.user_a,
          user_b: m.user_b,
          matched_at: m.matched_at,
          last_message: lastMsgData?.content ?? null,
          last_message_at: lastMsgData?.created_at ?? null,
          last_sender_id: lastMsgData?.sender_id ?? null,
          unread_count: count ?? 0,
          other_profile: profile as Profile,
        }
      })
    )

    setMatches(enriched)
    setLoading(false)
  }

  return { matches, loading, refetch: fetchMatches }
}
