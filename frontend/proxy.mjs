// Preserve the incoming Host to match the browser Origin checked by Python.
export function apiProxy(port) {
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error('Set PORT in backend/.env to a TCP port from 1 to 65535.')
  }
  return {
    target: 'http://127.0.0.1:' + port,
    changeOrigin: false,
    proxyTimeout: 32000,
    configure(proxy) {
      proxy.on('error', (err, req, res) => {
        if (!res?.writeHead || res.headersSent || res.writableEnded) return
        const unavailable = err.code === 'ECONNREFUSED'
        const code = unavailable ? 'backend_unavailable' : 'proxy_failure'
        res.writeHead(502, {
          'Content-Type':'application/json',
          'Cache-Control':'no-store',
          'X-HAKKU-Source':'vite-proxy'
        })
        res.end(JSON.stringify({code}))
      })
    }
  }
}
