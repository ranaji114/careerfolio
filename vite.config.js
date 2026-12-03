import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        careerfolio: resolve(import.meta.dirname, 'index.html'),
        typingTutor: resolve(import.meta.dirname, 'typing-tutor.html'),
      },
    },
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
