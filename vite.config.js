import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages alt dizin yayını için göreli asset yolu
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
  },
});
