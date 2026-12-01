import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // En local, Vite reenvía /api a Express (server/dev.js). En Vercel no hace falta:
    // el frontend y la función /api comparten dominio.
    proxy: {
      '/api': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
  build: {
    // TensorFlow.js va en un chunk aparte que solo se descarga si hay modelo configurado.
    chunkSizeWarningLimit: 2000,
  },
});
