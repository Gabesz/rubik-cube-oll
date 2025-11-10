import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/oll/',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['svg/Oll-1.svg'],
      manifest: {
        name: 'OLL Trainer',
        short_name: 'OLL Trainer',
        description: 'Practice and track Rubik’s Cube Orientation of the Last Layer algorithms.',
        start_url: '/oll/',
        scope: '/oll/',
        theme_color: '#0d6efd',
        background_color: '#f8f9fa',
        icons: [
          {
            src: 'svg/Oll-1.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
          },
          {
            src: 'svg/Oll-1.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
          },
        ],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
});

