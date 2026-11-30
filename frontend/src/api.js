const messages = {
  backend_unavailable: 'The development server cannot reach Python. Start backend/server.py on the port configured in backend/.env.',
  proxy_failure: 'The development proxy lost its connection to Python. Check the backend terminal and retry.',
  invalid_model: 'Groq rejected the configured model. Check AI_MODEL and account access.',
  provider_server: 'The AI provider returned a server error. Please retry.',
  invalid_response: 'The provider returned an unreadable or empty answer. Please retry.',
  incompatible: 'This page is connected to a different server. Run the updated backend/server.py with --open and use the page it opens.',
  connection: 'Unable to connect to HAKKU. Check that the server is running and retry.',
  missing_key: 'Missing a chat API key. For Groq, set GROQ_API_KEY in backend/.env and restart Python.',
  missing_speech_key: 'Missing GROQ_API_KEY for transcription. Configure the server or type your message.',
  invalid_key: 'The provider could not authenticate this request. Check the server API key and account permissions.',
  invalid_endpoint: 'Check AI_BASE_URL in backend/.env and restart HAKKU.',
  model_endpoint: 'The provider could not find the endpoint or model. Check AI_BASE_URL and AI_MODEL.',
  provider_request: 'The provider rejected this request. Check model settings or try a shorter message.',
  provider_network: 'HAKKU could not reach the AI provider. Check the network connection and retry.',
  configuration: 'The AI service is not configured correctly. Check the server API key, endpoint and model.',
  expired: 'This conversation expired. Start a new chat to continue.',
  full: 'This conversation is full. Start a new chat to continue.',
  conflict: 'Another request is in progress. Please retry after it finishes.',
  rate_limit: 'The AI service is temporarily busy or its quota is exhausted. Please retry in a moment.',
  timeout: 'The request timed out. Retry to recover your reply.',
  upstream: 'The AI service could not complete this request. Please retry.',
  invalid_request: 'The message could not be accepted. Check the input and try again.',
  too_large: 'This request is too large. Please shorten it and try again.',
  unavailable: 'HAKKU is temporarily unavailable. Please try again.',
  origin: 'Open the app from the address printed by the HAKKU server.',
  unexpected: 'HAKKU could not complete this request. Please retry.'
}

function failure(code, status) {
  return Object.assign(new Error(messages[code]), {code, status})
}

export async function api(path, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 35000)
  try {
    const res = await fetch('/api/' + path, {...options, cache:'no-store', signal:controller.signal})
    if (res.headers.get('X-HAKKU-Source') === 'vite-proxy') {
      const details = await res.json().catch(() => ({}))
      throw failure(details.code === 'backend_unavailable' ? 'backend_unavailable' : 'proxy_failure',res.status)
    }
    if (res.headers.get('X-HAKKU-API') !== 'chat-v3') {
      throw failure(res.status >= 500 ? 'connection' : 'incompatible', res.status)
    }
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      if (['truncated','unverified_reference'].includes(data?.code) && typeof data.error === 'string') {
        throw Object.assign(new Error(data.error), {code:data.code,status:res.status})
      }
      const code = data?.code === 'route' ? 'incompatible' : data?.code
      throw failure(Object.prototype.hasOwnProperty.call(messages,code) ? code : 'unexpected', res.status)
    }
    if (!data || typeof data !== 'object') throw failure('incompatible',res.status)
    if (path === 'conversations' && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(data.id || '')) {
      throw failure('incompatible',res.status)
    }
    if (path.startsWith('conversations/') && options.method !== 'DELETE') {
      if (!Array.isArray(data.messages) || !data.messages.every(m =>
        m && ['user','assistant'].includes(m.role) && typeof m.content === 'string')) {
        throw failure('incompatible',res.status)
      }
      if (options.method === 'POST' && data.messages[data.messages.length-1]?.role !== 'assistant') {
        throw failure('upstream',res.status)
      }
    }
    return data
  } catch (e) {
    if (e.name === 'AbortError') throw failure('timeout')
    if (e instanceof TypeError) throw failure('connection')
    throw e
  } finally { clearTimeout(timer) }
}

export async function checkBackend() {
  const status = await api('health')
  if (status.apiVersion !== 'chat-v3') throw failure('incompatible')
  return status
}

export const post = (path, data) => api(path, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
