import { useState } from 'react'
import { Send, Bot, User, Sparkles } from 'lucide-react'
import { DemoBadge } from './shared'

export default function AIChatDemo({ demo, accent = 'green' }) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [thinking, setThinking] = useState(false)

  const send = (text) => {
    const trimmed = (text || '').trim()
    if (!trimmed || thinking) return
    setMessages((m) => [...m, { role: 'user', text: trimmed }])
    setInput('')
    setThinking(true)
    setTimeout(() => {
      const reply = demo.replyFor(trimmed)
      setMessages((m) => [...m, { role: 'ai', reply }])
      setThinking(false)
    }, 1300)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-navy">{demo.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{demo.subtitle}</p>
        </div>
        <DemoBadge />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {demo.quick.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => send(q)}
            disabled={thinking}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:border-purple/40 hover:bg-purple/5 hover:text-purple disabled:opacity-50"
          >
            <Sparkles className="mr-1 inline h-3 w-3 text-purple" aria-hidden="true" />
            {q}
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-xl shadow-navy/5">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-mist/60 px-5 py-4">
          <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md ${accent.hub}`}>
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-navy">
              {demo.title} <span className="font-normal text-slate-400">· online</span>
            </p>
            <p className="text-xs text-slate-500">Demo assistant — replies instantly with structured guidance.</p>
          </div>
        </div>

        <div className="flex max-h-[30rem] min-h-[20rem] flex-col gap-4 overflow-y-auto p-5">
          <div className="flex items-start gap-3">
            <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-xl bg-gradient-to-br text-white ${accent.hub}`}>
              <Bot className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-mist px-4 py-2.5 text-sm text-slate-700">
              Hi, I am your {demo.title.toLowerCase().replace(' demo', '')}. Ask me anything — or tap a
              suggestion above to get started.
            </p>
          </div>

          {messages.map((msg, i) =>
            msg.role === 'user' ? (
              <div key={i} className="flex items-start justify-end gap-3">
                <p className="max-w-[85%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-deepblue to-purple px-4 py-2.5 text-sm text-white shadow-md">
                  {msg.text}
                </p>
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <User className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            ) : (
              <div key={i} className="flex items-start gap-3">
                <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-xl bg-gradient-to-br text-white ${accent.hub}`}>
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-mist px-4 py-3 text-sm text-slate-700">
                  <p className="font-display font-bold text-navy">{msg.reply.heading}</p>
                  <p className="mt-1.5 leading-relaxed">{msg.reply.body}</p>
                  {msg.reply.bullets && (
                    <ul className="mt-2.5 space-y-1.5">
                      {msg.reply.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <span className={`mt-1.5 h-1.5 w-1.5 flex-none rounded-full ${accent.text}`} aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {msg.reply.next && (
                    <p className="mt-3 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-purple shadow-sm">
                      {msg.reply.next}
                    </p>
                  )}
                </div>
              </div>
            ),
          )}

          {thinking && (
            <div className="flex items-center gap-2">
              <span className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br text-white ${accent.hub}`}>
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="flex gap-1.5 rounded-2xl rounded-tl-sm bg-mist px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-purple/60 [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-purple/60 [animation-delay:120ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-purple/60 [animation-delay:240ms]" />
              </span>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="flex items-center gap-3 border-t border-slate-100 bg-white p-4"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={demo.placeholder}
            className="flex-1 rounded-full border border-slate-200 bg-mist/60 px-5 py-3 text-sm text-navy outline-none transition-all focus:border-purple focus:bg-white focus:ring-2 focus:ring-purple/20 placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            className="inline-flex h-12 w-12 flex-none items-center justify-center rounded-full bg-gradient-to-r from-deepblue to-purple text-white shadow-md shadow-purple/25 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Send message"
          >
            <Send className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  )
}
