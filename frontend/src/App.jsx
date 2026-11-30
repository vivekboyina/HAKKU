
import React, { useState, useEffect, useRef } from 'react'
import Header from './components/Header'
import HomePage from './components/HomePage'
import Chat from './components/Chat'
import GuideShelf from './components/GuideShelf'
import { useConversation } from './useConversation'
import { useSpeech } from './useSpeech'
import { checkBackend } from './api'

// Remove Markdown symbols from spoken responses.
function speechText(text) {
  return String(text ?? '')
    .replace(/\\([*#_`~|>])/g, '$1')
    .replace(/!\[([^\]]*)\]\([^\n]*?\)/g, '$1')
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^\n]*?\)/gi, '$1')
    .replace(/\[\s*\d+(?:\s*[,–-]\s*\d+)*\s*\]/g, '')
    .replace(/https?:\/\/[^\s<>]+/gi, '')
    .replace(/<br\s*\/?\s*>/gi, '.\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/^\s*```[^\n]*$/gm, '')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, '')
    .replace(/^\s*\|?\s*:?-{3,}:?(?:\s*\|\s*:?-{3,}:?)*\s*\|?\s*$/gm, '')
    .replace(/^\s*(\d+)[.)]\s+/gm, 'Step $1. ')
    .replace(/^\s*[-+*•]\s+/gm, '')
    .replace(/\*+|`+|~~/g, '')
    .replace(/(^|\s)_{1,2}([^_\n]+)_{1,2}(?=\s|[.,!?;:]|$)/g, '$1$2')
    .replace(/\|/g, '. ')
    .replace(/[ \t]+([.,;!?])/g, '$1')
    .replace(/\s*\n+\s*/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

export default function App() {
  const chat = useConversation()

  const [view, setView] = useState(
    chat.active ? 'chat' : 'home'
  )

  const [language, setLang] = useState(
    sessionStorage.getItem('hakku.lang') || 'en'
  )

  const [muted, setMuted] = useState(
    sessionStorage.getItem('hakku.muted') !== 'false'
  )

  const [stage, setStage] = useState(null)
  const [health, setHealth] = useState(null)
  const [speechMode, setSpeechMode] = useState('browser')

  // Audio playback state
  const [audio, setAudio] = useState({
    index: null,
    status: 'idle'
  })

  const utteranceRef = useRef(null)
  const playbackVersion = useRef(0)

  const prefs = useRef({})
  prefs.current = { muted, view, language }

  const voice = useSpeech(
    language,
    Boolean(health?.speech),
    send,
    speechMode
  )

  // Stop playback completely.
  function stopAudio() {
    playbackVersion.current++
    utteranceRef.current = null

    window.speechSynthesis?.cancel()

    setAudio({
      index: null,
      status: 'idle'
    })
  }

  // Play or restart a response.
  function playAudio(text, index, lang = language) {
    if (!window.speechSynthesis) return

    const spoken = speechText(text)
    if (!spoken) return

    stopAudio()

    const synth = window.speechSynthesis

    if (synth.paused) {
      synth.resume()
    }

    const utterance = new SpeechSynthesisUtterance(spoken)

    // Detect Telugu script for the speech engine.
    utterance.lang = /[\u0C00-\u0C7F]/.test(spoken)
      ? 'te-IN'
      : 'en-IN'

    utterance.rate = 0.95
    utterance.pitch = 1
    utterance.volume = 1

    const voices = synth.getVoices()

    const preferredVoice = voices.find(
      v => v.lang === utterance.lang
    )

    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    utteranceRef.current = utterance

    utterance.onend = () => {
      if (utteranceRef.current !== utterance) return

      utteranceRef.current = null

      setAudio({
        index: null,
        status: 'idle'
      })
    }

    utterance.onerror = event => {
      if (utteranceRef.current !== utterance) return

      utteranceRef.current = null

      setAudio({
        index,
        status: 'error'
      })

      console.warn('Speech playback:', event.error)
    }

    setMuted(false)

    setAudio({
      index,
      status: 'playing'
    })

    synth.speak(utterance)
  }

  // Pause without losing the current position.
  function pauseAudio() {
    if (!utteranceRef.current) return

    window.speechSynthesis?.pause()

    setAudio(prev => ({
      ...prev,
      status: 'paused'
    }))
  }

  // Continue from the paused position.
  function resumeAudio() {
    if (!utteranceRef.current) return

    window.speechSynthesis?.resume()

    setAudio(prev => ({
      ...prev,
      status: 'playing'
    }))
  }

  useEffect(() => {
    checkBackend()
      .then(setHealth)
      .catch(e =>
        setHealth({
          offline: true,
          message: e.message
        })
      )
  }, [])

  useEffect(() => {
    document.documentElement.lang =
      language === 'te' ? 'te' : 'en'

    sessionStorage.setItem('hakku.lang', language)
  }, [language])

  useEffect(() => {
    sessionStorage.setItem('hakku.muted', muted)

    if (muted) {
      stopAudio()
    }
  }, [muted])

  useEffect(() => {
    return () => {
      utteranceRef.current = null
      window.speechSynthesis?.cancel()
    }
  }, [])

  // Stop audio before activating the microphone.
  const controlledVoice = {
    ...voice,
    toggle: () => {
      stopAudio()
      return voice.toggle()
    }
  }

  async function send(text, retry = null) {
    if (chat.busy) return

    stopAudio()
    voice.cancel()

    setView('chat')
    prefs.current.view = 'chat'

    const version = playbackVersion.current
    const replyIndex = chat.messages.length + 1

    const reply = await chat.send(
      text,
      language,
      stage,
      retry
    )

    // Automatically read new replies if unmuted.
    if (
      reply &&
      !prefs.current.muted &&
      prefs.current.view === 'chat' &&
      playbackVersion.current === version
    ) {
      playAudio(reply, replyIndex, language)
    }
  }

  function navigate(next) {
    voice.cancel()
    stopAudio()
    prefs.current.view = next
    setView(next)
  }

  return (
    <div className="min-h-screen bg-hakku-navy">

      <Header
        language={language}
        onLanguageChange={value => {
          stopAudio()
          setLang(value)
        }}
        isMuted={muted}
        onToggleMute={() => {
          if (!muted) stopAudio()
          setMuted(!muted)
        }}
        activeStage={stage}
        onStageChange={s => {
          setStage(s)
          navigate('home')
        }}
      />

      {health?.speech &&
        navigator.mediaDevices &&
        window.MediaRecorder && (
          <div className="max-w-4xl mx-auto px-4 py-1 text-right text-xs text-hakku-text-muted">

            <label>
              Voice input{' '}

              <select
                className="bg-hakku-slate rounded p-1"
                value={speechMode}
                onChange={e => {
                  stopAudio()
                  voice.cancel()
                  setSpeechMode(e.target.value)
                }}
              >
                <option value="browser">
                  Automatic
                </option>

                <option value="cloud">
                  Groq Whisper
                </option>
              </select>
            </label>
          </div>
        )}

      <main>
        {view === 'home' ? (
          <>
            {(chat.active || chat.recent.length > 0) && (
              <div className="mx-auto max-w-4xl text-right px-4 pt-3">

                <button
                  className="chip-primary"
                  onClick={() => navigate('chat')}
                >
                  {chat.active
                    ? 'Resume conversation →'
                    : 'Open conversations →'}
                </button>
              </div>
            )}

            {health && !health.configured && (
              <p
                role="status"
                className="text-center text-sm text-amber-200 px-4 pt-3"
              >
                {health.offline
                  ? health.message
                  : 'Chat needs a server API key.'}

                {' '}Self-guided tools are available below.
              </p>
            )}

            <fieldset
              disabled={chat.busy}
              className="min-w-0"
            >
              <HomePage
                language={language}
                activeStage={stage}
                onStartConversation={send}
                onStageChange={setStage}
                voice={controlledVoice}
              >
                <GuideShelf language={language} />
              </HomePage>
            </fieldset>
          </>
        ) : (
          <Chat
            chat={chat}
            voice={controlledVoice}
            send={send}
            home={() => navigate('home')}
            newChat={() => {
              chat.startNew()
              navigate('chat')
            }}
            language={language}
            audio={audio}
            playAudio={playAudio}
            pauseAudio={pauseAudio}
            resumeAudio={resumeAudio}
            stopAudio={stopAudio}
          />
        )}
      </main>
    </div>
  )
}
