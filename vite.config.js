import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        manualChunks: {
          // 누끼 엔진은 버튼을 눌렀을 때만 내려받도록 따로 떼어 둔다
          imgly: ['@imgly/background-removal'],
        },
      },
    },
  },
});
