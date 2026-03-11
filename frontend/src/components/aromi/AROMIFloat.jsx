import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Loader2, Bot } from 'lucide-react'
import { aromiAPI } from '../../api/services'
import useAppStore from '../../store/appStore'
import toast from 'react-hot-toast'

export default function AROMIFloat() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { aromiMessages, addAromiMessage, clearAromiMessages } = useAppStore()
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [aromiMessages, open])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMsg = { role: 'user', content: input.trim() }
    addAromiMessage(userMsg)
    setInput('')
    setLoading(true)

    // Detect context
    const msg = input.toLowerCase()
    let context = null
    if (msg.includes('travel') || msg.includes('traveling')) context = 'travel'
    else if (msg.includes('injur') || msg.includes('pain')) context = 'injury'
    else if (msg.includes('tired') || msg.includes('low energy')) context = 'low_energy'

    try {
      const { data } = await aromiAPI.chat(userMsg.content, context)
      addAromiMessage({ role: 'assistant', content: data.reply })

      if (data.updated_plan) {
        toast.success('AROMI updated your workout plan!')
      }
    } catch {
      addAromiMessage({ role: 'assistant', content: "I'm having trouble connecting right now. Please try again!" })
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      {/* Chat window */}
      {open && (
        <div className="fixed bottom-20 right-4 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 flex flex-col overflow-hidden" style={{ maxHeight: '500px' }}>
          {/* Header */}
          <div className="bg-primary-600 px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <Bot size={16} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">AROMI</p>
              <p className="text-primary-100 text-xs">Your AI Wellness Coach</p>
            </div>
            <button
              onClick={() => { clearAromiMessages(); aromiAPI.resetChat().catch(() => {}) }}
              className="text-primary-200 hover:text-white text-xs"
            >
              Clear
            </button>
            <button onClick={() => setOpen(false)}>
              <X size={18} className="text-white" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0" style={{ maxHeight: '320px' }}>
            {aromiMessages.length === 0 && (
              <div className="text-center py-8">
                <Bot size={32} className="text-primary-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Hi! I'm AROMI 👋</p>
                <p className="text-xs text-gray-400 mt-1">Ask me about workouts, nutrition, or tell me if you're traveling!</p>
              </div>
            )}
            {aromiMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-xl px-3 py-2">
                  <Loader2 size={14} className="text-gray-400 animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-100 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask AROMI anything..."
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="btn-primary px-3 py-2"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 w-14 h-14 bg-primary-600 rounded-full shadow-lg flex items-center justify-center z-50 hover:bg-primary-700 transition-colors relative"
      >
        {aromiMessages.length > 0 && !open && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-500 rounded-full text-white text-xs flex items-center justify-center">
            {aromiMessages.filter(m => m.role === 'assistant').length}
          </span>
        )}
        {open ? <X size={22} className="text-white" /> : <MessageCircle size={22} className="text-white" />}
      </button>
    </>
  )
}
