import {defineConfig, loadEnv} from 'vite'
import {fileURLToPath} from 'node:url'
import {apiProxy} from './proxy.mjs'
import react from '@vitejs/plugin-react'

export default defineConfig(({mode}) => {
  const backend = fileURLToPath(new URL('../backend/', import.meta.url))
  const port = process.env.PORT || loadEnv(mode, backend, 'PORT').PORT || '8787'
  const proxy = {'/api': apiProxy(port)}
  return {plugins:[react()], server:{port:5173,strictPort:true,proxy}, preview:{proxy}}
})
