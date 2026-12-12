import { useState, useRef, useEffect } from 'react'
import { MessageSquare, Send, User, Sprout } from 'lucide-react'
import api from '../services/apiClient'
import { useFarm } from '../farmContext'

export default function AIChatbot() {
  const { location, lang, t } = useFarm()
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (e) => {
    e?.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = { id: Date.now(), sender: 'user', text: input.trim() }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)
    setError('')

    try {
      const response = await api('chatbot/message?lang=' + lang, { message: userMessage.text, location })
      setMessages((prev) => [...prev, { id: Date.now(), sender: 'ai', ...response }])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChipClick = (text) => {
    setInput(text)
  }

  return (
    <div className="max-w-4xl mx-auto min-h-[560px] h-[calc(100dvh-140px)] flex flex-col">
      <div className="flex items-center gap-3 mb-2 shrink-0">
        <MessageSquare className="w-6 h-6 text-primary-600" />
        <h2 className="text-xl font-bold text-slate-800">{t('AI Chatbot')}</h2>
      </div>
      <p className="text-slate-500 mb-6 shrink-0">
        MiniLM matches each question to live data and official resources. Weather uses {location}. Market
        answers use Uttar Pradesh.
      </p>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col flex-1 overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          {!messages.length && <p className="muted">{t('Ask a farming question')}</p>}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-primary-600 text-white'}`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Sprout className="w-4 h-4" />}
              </div>
              <div
                className={`max-w-[75%] rounded-2xl p-4 text-sm ${msg.sender === 'user' ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'}`}
              >
                <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</p>
                {msg.url && (
                  <a className="link" href={msg.url}>
                    {t('Open')} ↗
                  </a>
                )}
              </div>
            </div>
          ))}
          {error && (
            <p className="text-red-600" role="alert">
              {error}
            </p>
          )}
          {loading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center shrink-0">
                <Sprout className="w-4 h-4" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"
                  style={{ animationDelay: '0.2s' }}
                ></div>
                <div
                  className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"
                  style={{ animationDelay: '0.4s' }}
                ></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions & Input */}
        <div className="p-4 bg-white border-t border-slate-100 shrink-0">
          <div className="flex flex-wrap gap-2 mb-4">
            {(lang === 'hi'
              ? ['आज का मौसम', 'चावल मंडी भाव', 'फसल बीमा']
              : ['Weather today', 'Wheat market prices', 'Crop insurance', 'Soil testing']
            ).map((chip, i) => (
              <button
                key={i}
                onClick={() => handleChipClick(chip)}
                className="bg-primary-50 text-primary-700 px-4 py-1.5 rounded-full text-xs font-medium hover:bg-primary-100 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('Ask a farming question')}
              maxLength={350}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={!input.trim() || loading}
              className="absolute right-2 p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
