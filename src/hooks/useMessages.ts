import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Message } from '../types'
import { useAppStore } from '../store/useAppStore'
import toast from 'react-hot-toast'

export function useMessages(matchId: string | null) {
  const { currentUser } = useAppStore()
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  // Initial load
  useEffect(() => {
    if (!matchId) return
    setLoading(true)
    supabase
      .from('messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setMessages((data as Message[]) ?? [])
        setLoading(false)
      })
  }, [matchId])

  // Realtime subscription
  useEffect(() => {
    if (!matchId) return

    const channel = supabase
      .channel(`match:${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          setMessages(prev => {
            // Avoid duplicates (optimistic update already added it)
            const exists = prev.some(m => m.id === payload.new.id)
            if (exists) return prev
            return [...prev, payload.new as Message]
          })
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [matchId])

  // Mark messages as read when viewing thread
  useEffect(() => {
    if (!matchId || !currentUser) return
    supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('match_id', matchId)
      .is('read_at', null)
      .neq('sender_id', currentUser.id)
      .then(() => {})
  }, [matchId, currentUser])

  const sendMessage = useCallback(async (content: string) => {
    if (!matchId || !currentUser) return

    const optimisticId = crypto.randomUUID()
    const optimistic: Message = {
      id: optimisticId,
      match_id: matchId,
      sender_id: currentUser.id,
      content,
      read_at: null,
      created_at: new Date().toISOString(),
    }
    setMessages(prev => [...prev, optimistic])

    const { error } = await supabase
      .from('messages')
      .insert({ match_id: matchId, sender_id: currentUser.id, content })

    if (error) {
      setMessages(prev => prev.filter(m => m.id !== optimisticId))
      toast.error('Failed to send message')
    }
  }, [matchId, currentUser])

  return { messages, loading, sendMessage }
}
