import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/Earth/',
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['three'],
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          globe: ['globe.gl', 'three'],
          atlas: ['world-atlas/countries-110m.json', 'topojson-client', 'world-countries'],
        },
      },
    },
  },
});
