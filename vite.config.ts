import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/auth': 'https://autobid-backend-production-88809215.up.railway.app',
        '/vehicles': 'https://autobid-backend-production-88809215.up.railway.app',
        '/auctions': 'https://autobid-backend-production-88809215.up.railway.app',
        '/bids': 'https://autobid-backend-production-88809215.up.railway.app',
        '/shipments': 'https://autobid-backend-production-88809215.up.railway.app',
        '/payments': 'https://autobid-backend-production-88809215.up.railway.app',
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
