import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const { VITE_API_URL } = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: VITE_API_URL || 'http://127.0.0.1:8000',
          changeOrigin: true,
          configure: proxy => proxy.on('proxyReq', proxyRequest => proxyRequest.removeHeader('origin')),
        },
      },
    },
  }
})
