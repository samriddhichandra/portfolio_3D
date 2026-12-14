import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('/node_modules/three/')) return 'three'
          if (id.includes('/node_modules/@react-three/fiber/')) return 'fiber'
          if (id.includes('/node_modules/@react-three/drei/')) return 'drei'
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-vendor'
          return undefined
        },
      },
    },
  },
})
