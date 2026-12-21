import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5173,
    strictPort: false
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: 'index.html',
        omen: 'omen.html',
        anchor: 'anchor.html',
        play: 'play.html',
        vespera: 'vespera.html',
        dossiers: 'dossiers.html'
      }
    }
  }
});
