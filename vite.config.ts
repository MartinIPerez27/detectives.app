import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative base: works under any GitHub Pages repo path (routing is hash based).
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // The app asks before switching to a new version (see UpdateBanner).
      registerType: 'prompt',
      manifest: {
        name: 'Detectives',
        short_name: 'Detectives',
        description: 'Puzles de deducción por grillas',
        lang: 'es-AR',
        display: 'standalone',
        theme_color: '#2b3440',
        background_color: '#2b3440',
        icons: [
          { src: 'icons/192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The fact banks are chunks, so every category works offline from the first visit.
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2}'],
      },
    }),
  ],
});
