// Device recognition and short recordings for server-side transcription.
export const LANG_CODE = { en: 'en-IN', te: 'te-IN', mix: 'en-IN' }

const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition
export const sttSupported = () => !!SR()

export function startRecognition({ lang, onInterim, onError, onEnd }) {
  const r = new (SR())()
  r.lang = LANG_CODE[lang]
  r.interimResults = true
  r.continuous = false
  r.maxAlternatives = 1
  let finalText = ''
  r.onresult = (e) => {
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i]
      if (res.isFinal) finalText += res[0].transcript + ' '
      else interim += res[0].transcript
    }
    onInterim((finalText + interim).trim())
  }
  r.onerror = (e) => onError(e.error)
  r.onend = () => onEnd(finalText.trim())
  r.start()
  return r
}

// Recording for Groq Whisper (also the fallback when the browser has no SpeechRecognition)
export const recorderSupported = () => !!(navigator.mediaDevices && window.MediaRecorder)
export async function startRecorder({ onEnd, onError, maxMs = 12000 }) {
  let stream
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }) }
  catch (e) { onError(e.name === 'NotFoundError' ? 'audio-capture' : 'not-allowed'); return null }
  const rec = new MediaRecorder(stream), chunks = []
  const timer = setTimeout(() => rec.state !== 'inactive' && rec.stop(), maxMs)
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  rec.onstop = () => {
    clearTimeout(timer)
    stream.getTracks().forEach((t) => t.stop())
    onEnd(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }))
  }
  rec.start()
  return rec
}
