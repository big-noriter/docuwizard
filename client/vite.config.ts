import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      onwarn(warning, warn) {
        // Suppress TypeScript warnings during build
        if (warning.code === 'UNRESOLVED_IMPORT' || warning.code === 'EMPTY_BUNDLE') return;
        warn(warning);
      }
    }
  },
  server: {
    host: true,
    port: 3000,
    strictPort: true,
    allowedHosts: [
      'f875796d-e99b-4669-9598-5785a21ca364-00-1rr5x48f49djl.picard.replit.dev',
      '.replit.dev'
    ]
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@shared": path.resolve(__dirname, "../shared"),
      "@assets": path.resolve(__dirname, "./src/assets")
    }
  }
})