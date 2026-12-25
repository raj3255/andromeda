import { defineConfig, Plugin } from 'vite';

function portalSdkPlugin(): Plugin {
  const portal =
    process.env.VITE_PORTAL === 'poki'
      ? 'poki'
      : process.env.VITE_PORTAL === 'itch'
        ? 'itch'
        : 'crazygames';
  const src =
    portal === 'poki'
      ? 'https://game-cdn.poki.com/scripts/v2/poki-sdk.js'
      : 'https://sdk.crazygames.com/crazygames-sdk-v3.js';

  return {
    name: 'portal-sdk-inject',
    transformIndexHtml(html) {
      if (portal === 'itch') {
        return html;
      }
      return {
        html,
        tags: [
          {
            tag: 'script',
            attrs: { src, defer: true },
            injectTo: 'head'
          }
        ]
      };
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [portalSdkPlugin()],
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
