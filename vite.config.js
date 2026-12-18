import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 빌드 및 개발 서버 설정 파일입니다.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
