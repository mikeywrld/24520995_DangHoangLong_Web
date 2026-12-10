import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = process.env.API_TARGET || 'http://localhost:3005';

const proxy = {
  '/api': { target: API_TARGET, changeOrigin: true },
  '/realtime': { target: API_TARGET.replace(/^http/, 'ws'), ws: true },
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5175, strictPort: true, proxy },
  preview: { port: 4175, proxy },
  build: {
    rollupOptions: {
      output: {
        manualChunks: { firebase: ['firebase/app', 'firebase/auth'], pusher: ['pusher-js'] },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
  },
});
