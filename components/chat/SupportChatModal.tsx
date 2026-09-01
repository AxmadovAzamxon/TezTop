'use client'

import React, { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { X, Send, User, ShieldCheck } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface SupportChatModalProps {
  isOpen: boolean
  onClose: () => void
  userId: string
}

interface ChatMessage {
  id: string
  chat_id: string
  sender_id: string
  message: string
  is_admin: boolean
  created_at: string
}

export default function SupportChatModal({ isOpen, onClose, userId }: SupportChatModalProps) {
  const [chatId, setChatId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (!isOpen) return

    const initChat = async () => {
      setLoading(true)
      try {
        // 1. Try to find existing chat
        let { data: chatData, error: chatError } = await supabase
          .from('support_chats')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle()

        if (chatError) throw chatError

        // 2. If no chat exists, create one
        if (!chatData) {
          const { data: newChat, error: createError } = await supabase
            .from('support_chats')
            .insert({ user_id: userId })
            .select('id')
            .single()

          if (createError) throw createError
          chatData = newChat
        }

        const activeChatId = chatData.id
        setChatId(activeChatId)

        // 3. Fetch messages
        const { data: messagesData, error: messagesError } = await supabase
          .from('support_messages')
          .select('*')
          .eq('chat_id', activeChatId)
          .order('created_at', { ascending: true })

        if (messagesError) throw messagesError
        setMessages(messagesData || [])

        // 4. Subscribe to realtime updates
        const channel = supabase
          .channel(`support_chat_${activeChatId}`)
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'support_messages',
              filter: `chat_id=eq.${activeChatId}`,
            },
            (payload) => {
              setMessages((prev) => {
                // Prevent duplicate messages if we sent it ourselves
                if (prev.find((m) => m.id === payload.new.id)) return prev
                return [...prev, payload.new as ChatMessage]
              })
            }
          )
          .subscribe()

        return () => {
          supabase.removeChannel(channel)
        }
      } catch (err: any) {
        console.error('Error init chat:', err)
        toast.error("Chatni yuklashda xatolik yuz berdi")
      } finally {
        setLoading(false)
      }
    }

    const cleanupPromise = initChat()
    
    return () => {
      cleanupPromise.then(cleanup => {
        if (cleanup) cleanup()
      })
    }
  }, [isOpen, userId, supabase])

  useEffect(() => {
    scrollToBottom()
  }, [messages, isOpen])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !chatId) return

    const tempMsg = newMessage
    setNewMessage('')
    setSending(true)

    try {
      const { error } = await supabase
        .from('support_messages')
        .insert({
          chat_id: chatId,
          sender_id: userId,
          message: tempMsg,
          is_admin: false,
        })

      if (error) throw error
    } catch (err: any) {
      console.error('Send error:', err)
      toast.error('Xabar yuborishda xatolik')
      setNewMessage(tempMsg)
    } finally {
      setSending(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center sm:items-end sm:justify-end sm:p-6 bg-black/20 backdrop-blur-sm sm:bg-transparent sm:backdrop-blur-none">
      <div 
        className="w-full h-full sm:h-auto sm:max-h-[600px] sm:w-[400px] bg-white sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 sm:slide-in-from-bottom-8 duration-300 border border-gray-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md border border-white/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm">TEZTOP Qo'llab-quvvatlash</h3>
              <p className="text-xs text-blue-100 font-medium">Odatda 5 daqiqada javob beramiz</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-4">
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-sm opacity-50">
              Xabarlar yuklanmoqda...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 mb-4">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h4 className="font-bold mb-2">Qanday yordam bera olamiz?</h4>
              <p className="text-sm opacity-60">Savollaringiz bo'lsa bemalol yozing, adminlarimiz tez orada javob berishadi.</p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isMe = msg.sender_id === userId
              return (
                <div key={msg.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex max-w-[80%] ${isMe ? 'flex-row-reverse' : 'flex-row'} gap-2`}>
                    
                    {!isMe && (
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex-shrink-0 flex items-center justify-center border border-indigo-200 mt-auto">
                        <ShieldCheck className="w-4 h-4 text-indigo-600" />
                      </div>
                    )}

                    <div className={`p-3 rounded-2xl text-sm ${
                      isMe 
                        ? 'bg-blue-600 text-white rounded-br-sm' 
                        : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm shadow-sm'
                    }`}>
                      {msg.message}
                      <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                        {new Date(msg.created_at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex items-end gap-2">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend(e)
              }
            }}
            placeholder="Xabar yozing..."
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none max-h-32 min-h-[44px]"
            rows={1}
            disabled={sending || loading}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending || loading}
            className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
          >
            <Send className="w-5 h-5 -ml-1" />
          </button>
        </form>
      </div>
    </div>
  )
}
