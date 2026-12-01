import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { courseDataOptimizationsPlugin } from './scripts/viteOptimizations.mjs';

const isTest = Boolean(process.env.VITEST);

export default defineConfig({
  plugins: [courseDataOptimizationsPlugin(), react(), !isTest && tailwindcss()],
  test: {
    environment: 'happy-dom',
    pool: 'threads',
    globals: true,
    setupFiles: ['./src/tests/setup.ts'],
  },
});
