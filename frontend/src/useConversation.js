import {useEffect, useRef, useState} from 'react'
import {api, post, checkBackend} from './api'
const KEY = 'hakku.active.v2'

function requestId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = Array.from(bytes, b => b.toString(16).padStart(2,'0')).join('')
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-')
}

export function useConversation() {
  const id = useRef(sessionStorage.getItem(KEY))
  const lock = useRef(false)
  const [recent, setRecent] = useState(() => JSON.parse(sessionStorage.getItem(KEY+'.recent') || '[]'))
  function updateRecent(fn) {
    setRecent(prev => {
      const next = fn(prev)
      sessionStorage.setItem(KEY+'.recent',JSON.stringify(next))
      return next
    })
  }
  const [messages, setMessages] = useState([])
  const [pending, setPending] = useState(null)
  const [busy, setBusy] = useState(Boolean(id.current))
  const [error, setError] = useState('')
  const [active, setActive] = useState(Boolean(id.current))

  function forget(remove = true) {
    const old = id.current
    if(remove) updateRecent(prev=>prev.filter(c=>c.id!==old))
    id.current = null
    sessionStorage.removeItem(KEY)
    setActive(false)
    setMessages([])
    setPending(null)
  }

  useEffect(() => {
    if (!id.current) return
    lock.current = true
    api('conversations/' + id.current).then(r => setMessages(r.messages)).catch(e => {
      if (e.code === "expired") forget()
      setError(e.message)
    }).finally(() => { lock.current = false; setBusy(false) })
  }, [])

  async function send(text, language, stage, retry = null) {
    if (lock.current || !text.trim()) return
    lock.current = true
    setBusy(true)
    if (!retry) setError('')
    const turn = retry || {text:text.trim(), requestId:requestId(), language, stage}
    setPending(turn)
    setActive(true)
    try {
      await checkBackend()
      if (!id.current) {
        id.current = (await post('conversations', {})).id
        sessionStorage.setItem(KEY, id.current)
        const current = id.current
        updateRecent(prev=>[{id:current,title:text.slice(0,55)}, ...prev].slice(0,16))
      }
      const r = await post('conversations/' + id.current + '/messages', turn)
      setMessages(r.messages)
      setPending(null)
      setError('')
      return r.messages[r.messages.length-1].content
    } catch (e) {
      setError(e.message)
    } finally { lock.current = false; setBusy(false) }
  }

  async function clear() {
    if (lock.current) return false
    lock.current = true
    setBusy(true)
    try {
      if (id.current) await api('conversations/' + id.current, {method:'DELETE'})
      forget()
      setError('')
      return true
    } catch (e) {
      if (e.code === "expired") { forget(); setError(''); return true }
      setError(e.message)
      return false
    } finally { lock.current = false; setBusy(false) }
  }
  function startNew() {
    if(lock.current) return
    forget(false)
    setError('')
  }
  async function open(key) {
    if(lock.current || !key) return
    lock.current = true
    setBusy(true)
    try {
      const r = await api('conversations/'+key)
      id.current = key
      sessionStorage.setItem(KEY,key)
      setMessages(r.messages);setPending(null);setError('');setActive(true)
    } catch(e) {
      if(e.code==="expired") updateRecent(prev=>prev.filter(c=>c.id!==key))
      setError(e.message)
    } finally {lock.current=false;setBusy(false)}
  }
  return {messages, busy, error, pending, active, send, clear, startNew, open, recent, current:id.current}
}
