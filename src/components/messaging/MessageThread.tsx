import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../../hooks/useMessages'
import { useAppStore } from '../../store/useAppStore'
import { Avatar } from '../ui/Avatar'
import type { Profile } from '../../types'
import { format } from 'date-fns'

interface MessageThreadProps {
  matchId: string
  otherProfile: Profile | undefined
}

export function MessageThread({ matchId, otherProfile }: MessageThreadProps) {
  const { currentUser } = useAppStore()
  const { messages, loading, sendMessage } = useMessages(matchId)
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput('')
    await sendMessage(text)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-stone-100 px-4 py-3 flex items-center gap-3 bg-white">
        <Avatar src={otherProfile?.photo_urls?.[0]} name={otherProfile?.display_name} size="md" />
        <div>
          <p className="font-semibold text-stone-800 text-sm">{otherProfile?.display_name}</p>
          {otherProfile?.denomination && (
            <p className="text-xs text-stone-400">✝️ {otherProfile.denomination}</p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2">
        {loading && (
          <div className="text-center text-stone-400 text-sm py-4">Loading...</div>
        )}
        {messages.map(msg => {
          const isMe = msg.sender_id === currentUser?.id
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} gap-2`}>
              {!isMe && (
                <Avatar src={otherProfile?.photo_urls?.[0]} name={otherProfile?.display_name} size="sm" />
              )}
              <div className={`max-w-[70%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`px-3 py-2 rounded-2xl text-sm ${
                  isMe
                    ? 'bg-terracotta-500 text-white rounded-br-sm'
                    : 'bg-stone-100 text-stone-800 rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
                <span className="text-xs text-stone-400 mt-0.5">
                  {format(new Date(msg.created_at), 'h:mm a')}
                </span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="border-t border-stone-100 px-4 py-3 flex gap-2 bg-white">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 rounded-full border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-400 bg-white"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="w-10 h-10 rounded-full bg-terracotta-500 text-white flex items-center justify-center disabled:opacity-40 hover:bg-terracotta-600 transition-colors"
        >
          ➤
        </button>
      </form>
    </div>
  )
}
