import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
    mockReset: true,
    // Las pruebas E2E de Playwright se ejecutan aparte (npm run test:e2e)
    exclude: ['node_modules', 'dist', 'e2e/**'],
    coverage: { reporter: ['text', 'html'], include: ['src/**'] },
  },
});
