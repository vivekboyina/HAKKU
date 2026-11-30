import {useState,useRef,useEffect} from 'react'
import {startRecognition,startRecorder,recorderSupported,sttSupported} from './voice'
import {api} from './api'

export function useSpeech(language, cloud, onResult, mode) {
  const device = useRef(null)
  const seq = useRef(0)
  const callback = useRef(onResult)
  callback.current = onResult
  const [listening,setListening] = useState(false)
  const [interim,setInterim] = useState('')
  const [error,setError] = useState('')
  function cancel() {
    seq.current++
    const rec = device.current
    device.current = null
    if (rec) { try { rec.abort ? rec.abort() : rec.stop() } catch {} }
    setListening(false)
    setError('')
    setInterim('')
  }
  useEffect(() => {cancel(); return cancel}, [language])
  async function toggle() {
    if (listening) { if(device.current) device.current.stop(); else cancel(); return }
    const token = ++seq.current
    setListening(true); setError(''); setInterim('')
    const fail = reason => {
      if(token !== seq.current) return
      setListening(false)
      setError('Voice input: ' + reason + '. You can type your question below.')
    }
    const done = text => {
      if(token !== seq.current) return
      setListening(false); setInterim('')
      if(text.trim()) callback.current(text.trim())
    }
    try {
      if(sttSupported() && mode !== "cloud") {
        device.current = startRecognition({lang:language === 'tanglish' ? 'mix' : language,onInterim:setInterim,onError:fail,onEnd:done})
      } else if(cloud && recorderSupported()) {
        const rec = await startRecorder({onError:fail, onEnd:async blob => {
          if(token !== seq.current) return
          device.current = null
          setInterim('Transcribing…')
          try {
            const mime = encodeURIComponent(blob.type.split(';')[0])
            const r = await api('ai/transcribe?mime='+mime+'&lang='+language,{method:'POST',body:blob})
            done(r.text)
          } catch(e) { fail(e.message) }
        }})
        if(token === seq.current) device.current = rec
        else if(rec?.state === 'recording') rec.stop()
      }
    } catch(e) {fail(e.message)}
  }
  return {listening,interim,error,toggle,cancel,supported:sttSupported() || (cloud && recorderSupported())}
}
