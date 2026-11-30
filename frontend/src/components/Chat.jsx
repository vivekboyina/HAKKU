
import React, { useEffect, useRef, useState } from 'react'

import {
  ArrowLeft,
  Mic,
  MicOff,
  Send,
  Trash2,
  Loader2,
  Shield,
  User,
  Plus,
  Play,
  Pause,
  Square,
  RotateCcw
} from 'lucide-react'

import Answer from './Answer'

const button =
  'p-2.5 rounded-xl bg-hakku-slate border border-hakku-border hover:text-hakku-accent disabled:opacity-40'

const audioButton =
  'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-hakku-border bg-hakku-slate text-xs hover:text-hakku-accent hover:border-hakku-accent disabled:opacity-40 transition-colors'

export default function Chat({
  chat,
  voice,
  send,
  home,
  newChat,
  language,
  audio,
  playAudio,
  pauseAudio,
  resumeAudio,
  stopAudio
}) {
  const [text, setText] = useState('')
  const [confirm, setConfirm] = useState(false)

  const end = useRef(null)
  const input = useRef(null)
  const nearEnd = useRef(true)

  const te = language === 'te'

  const audioSupported =
    typeof window !== 'undefined' &&
    Boolean(window.speechSynthesis)

  useEffect(() => {
    if (nearEnd.current) {
      end.current?.scrollIntoView({
        block: 'nearest'
      })
    }
  }, [chat.messages, chat.pending, chat.error])

  function submit(e) {
    e.preventDefault()

    if (chat.busy || !text.trim()) return

    nearEnd.current = true

    stopAudio()
    send(text)
    setText('')
  }

  const visible = chat.pending
    ? [
        ...chat.messages,
        {
          role: 'user',
          content: chat.pending.text
        }
      ]
    : chat.messages

  return (
    <section className="chat-layout max-w-4xl mx-auto flex flex-col">

      {/* Conversation navigation */}
      <nav className="flex items-center gap-2 px-4 py-2 border-b border-hakku-border">

        <button
          className="flex gap-1 items-center text-sm"
          onClick={home}
        >
          <ArrowLeft size={16} />
          {te ? 'హోమ్' : 'Home'}
        </button>

        {chat.recent.length > 0 && (
          <select
            aria-label="Conversation history"
            className="ml-auto min-w-0 max-w-[30%] bg-hakku-slate text-xs rounded-lg p-2"
            value={chat.current || ''}
            disabled={chat.busy}
            onChange={e => {
              stopAudio()
              voice.cancel()
              chat.open(e.target.value)
              setText('')
              setConfirm(false)
            }}
          >
            <option value="">History</option>

            {chat.recent.map(c => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        )}

        <button
          className={button + ' ml-auto flex gap-1 items-center text-xs'}
          disabled={chat.busy}
          onClick={() => {
            stopAudio()
            setConfirm(false)
            setText('')
            newChat()
          }}
        >
          <Plus size={16} />
          {te ? 'కొత్త చాట్' : 'New chat'}
        </button>

        <button
          className={button}
          title="Clear conversation"
          disabled={chat.busy || !chat.active}
          onClick={() => setConfirm(true)}
        >
          <Trash2 size={16} />
        </button>

      </nav>

      {/* Delete confirmation */}
      {confirm && (
        <div
          role="group"
          aria-label="Confirm clearing"
          className="px-4 py-2 bg-hakku-slate text-sm flex flex-wrap gap-3"
        >
          Delete this conversation?

          <button
            className="text-red-300"
            onClick={async () => {
              stopAudio()
              voice.cancel()
              await chat.clear()
              setConfirm(false)
              setText('')
            }}
          >
            Delete chat
          </button>

          <button onClick={() => setConfirm(false)}>
            Cancel
          </button>
        </div>
      )}

      {/* Conversation messages */}
      <div
        className="flex-1 overflow-y-auto px-4 py-5 space-y-4"
        onScroll={e => {
          const el = e.currentTarget

          nearEnd.current =
            el.scrollHeight -
            el.scrollTop -
            el.clientHeight < 80
        }}
        role="log"
        aria-label="Conversation"
      >

        {!visible.length && (
          <div className="text-center py-16 text-hakku-text-muted">

            <Shield
              className="mx-auto mb-3 text-amber-400"
              size={36}
            />

            {te
              ? 'మీ పరిస్థితి చెప్పండి'
              : 'Describe your situation to get started.'}

          </div>
        )}

        {visible.map((m, i) => {
          const isAssistant = m.role === 'assistant'

          const isPlaying =
            audio?.index === i &&
            audio?.status === 'playing'

          const isPaused =
            audio?.index === i &&
            audio?.status === 'paused'

          const hasAudioError =
            audio?.index === i &&
            audio?.status === 'error'

          return (
            <div
              key={(chat.current || 'new') + i}
              className={
                'flex gap-2 ' +
                (m.role === 'user' ? 'justify-end' : '')
              }
            >

              {isAssistant && (
                <Shield className="avatar accent-gradient" />
              )}

              <article
                aria-label={m.role}
                className={
                  'glass-card max-w-[85%] min-w-0 px-4 py-3 text-sm leading-6 break-words ' +
                  (m.role === 'user'
                    ? 'bg-hakku-accent/10 border-hakku-accent/20'
                    : '')
                }
              >

                <div className="text-xs font-semibold text-hakku-text-muted mb-1">
                  {m.role === 'user'
                    ? te ? 'మీరు' : 'You'
                    : 'HAKKU · AI'}
                </div>

                {isAssistant ? (
                  <>
                    {/* Preserve Markdown and legal citations */}
                    <Answer
                      message={m}
                      language={language}
                    />

                    {/* Audio playback controls */}
                    {audioSupported && (
                      <div className="mt-3 pt-3 border-t border-hakku-border">

                        <div className="flex items-center flex-wrap gap-2">

                          {/* Play */}
                          {!isPlaying && !isPaused && (
                            <button
                              type="button"
                              className={audioButton}
                              title="Read response aloud"
                              disabled={chat.busy || voice.listening}
                              onClick={() => {
                                voice.cancel()
                                playAudio(m.content, i)
                              }}
                            >
                              <Play size={14} />
                              Play
                            </button>
                          )}

                          {/* Pause */}
                          {isPlaying && (
                            <button
                              type="button"
                              className={audioButton}
                              title="Pause audio"
                              onClick={pauseAudio}
                            >
                              <Pause size={14} />
                              Pause
                            </button>
                          )}

                          {/* Resume */}
                          {isPaused && (
                            <button
                              type="button"
                              className={audioButton}
                              title="Continue listening"
                              onClick={resumeAudio}
                            >
                              <Play size={14} />
                              Resume
                            </button>
                          )}

                          {/* Stop */}
                          <button
                            type="button"
                            className={audioButton}
                            title="Stop audio"
                            disabled={!isPlaying && !isPaused}
                            onClick={stopAudio}
                          >
                            <Square size={13} />
                            Stop
                          </button>

                          {/* Restart */}
                          <button
                            type="button"
                            className={audioButton}
                            title="Restart from beginning"
                            disabled={chat.busy || voice.listening}
                            onClick={() => {
                              voice.cancel()
                              playAudio(m.content, i)
                            }}
                          >
                            <RotateCcw size={14} />
                            Restart
                          </button>

                        </div>

                        {/* Playback status */}
                        {isPlaying && (
                          <div
                            role="status"
                            className="flex items-center gap-2 text-xs text-emerald-400 mt-2"
                          >
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Playing audio…
                          </div>
                        )}

                        {isPaused && (
                          <p
                            role="status"
                            className="text-xs text-amber-300 mt-2"
                          >
                            Audio paused. Press Resume to continue.
                          </p>
                        )}

                        {hasAudioError && (
                          <p
                            role="status"
                            className="text-xs text-red-300 mt-2"
                          >
                            Audio could not play. Try Restart.
                          </p>
                        )}

                      </div>
                    )}
                  </>
                ) : (
                  <p className="whitespace-pre-wrap">
                    {m.content}
                  </p>
                )}

              </article>

              {m.role === 'user' && (
                <User className="avatar bg-hakku-slate text-slate-300" />
              )}

            </div>
          )
        })}

        {/* Loading indicator */}
        {chat.busy && (
          <div
            role="status"
            className="flex gap-2 items-center text-sm text-hakku-text-muted"
          >
            <Loader2
              size={16}
              className="animate-spin"
            />

            {te
              ? 'వేచి ఉండండి…'
              : 'Working on your conversation…'}
          </div>
        )}

        {/* Error and retry */}
        {chat.error && (
          <div
            role="alert"
            className="glass-card p-4 text-sm border-amber-500/40"
          >
            <p className="font-semibold text-amber-200">
              {chat.busy
                ? 'Retrying your message…'
                : 'Chat needs attention'}
            </p>

            <p className="mt-1 text-slate-300">
              {chat.error}
            </p>

            {chat.pending && (
              <button
                disabled={chat.busy}
                className="inline-flex items-center gap-2 mt-3 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 font-semibold text-amber-200 disabled:opacity-50"
                onClick={() =>
                  send(
                    chat.pending.text,
                    chat.pending
                  )
                }
              >
                {chat.busy && (
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />
                )}

                {chat.busy
                  ? 'Retrying…'
                  : 'Retry message'}
              </button>
            )}
          </div>
        )}

        <div ref={end} />

      </div>

      {/* Message input */}
      <div className="px-4 py-3 border-t border-hakku-border">

        <form
          onSubmit={submit}
          className="flex items-end gap-2"
        >

          <button
            className={button}
            type="button"
            onClick={voice.toggle}
            disabled={!voice.supported || chat.busy}
            title={
              voice.listening
                ? 'Stop listening'
                : 'Start speaking'
            }
          >
            {voice.listening
              ? <MicOff size={20} />
              : <Mic size={20} />}
          </button>

          <textarea
            ref={input}
            rows={2}
            maxLength={4000}
            aria-label="Message"
            placeholder={
              te
                ? 'మీ ప్రశ్న టైప్ చేయండి…'
                : 'Type your question…'
            }
            value={text}
            onChange={e =>
              setText(e.target.value)
            }
            onKeyDown={e => {
              if (
                e.key === 'Enter' &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                submit(e)
              }
            }}
            className="resize-none flex-1 min-w-0 rounded-xl bg-hakku-slate border border-hakku-border px-3 py-2 text-sm"
          />

          <button
            className={button + ' text-amber-300'}
            disabled={chat.busy || !text.trim()}
            aria-label="Send message"
          >
            <Send size={20} />
          </button>

        </form>

        <p
          className="text-xs mt-2 text-hakku-text-muted"
          role="status"
        >
          {voice.error ||
            (voice.listening
              ? voice.interim || 'Listening…'
              : te
                ? 'వ్యక్తిగత గుర్తింపు వివరాలను పంచుకోవద్దు.'
                : 'Legal awareness · Avoid sharing personal identifiers.')}
        </p>

      </div>

    </section>
  )
}
