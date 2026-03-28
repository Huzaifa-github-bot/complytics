import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Prefer localhost (Windows-friendly). Override: VITE_BACKEND_URL=http://127.0.0.1:8000
const BACKEND = process.env.VITE_BACKEND_URL || 'http://localhost:8000';

/** React Router paths that share the /superadmin prefix with the FastAPI router — must not be proxied. */
function isSuperadminSpaPath(url) {
  const path = (url || '').split('?')[0];
  return (
    path === '/superadmin/login' ||
    path === '/superadmin/dashboard' ||
    path.startsWith('/superadmin/dashboard/')
  );
}

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [
          ['babel-plugin-import', {
            libraryName: 'lucide-react',
            libraryDirectory: 'dist/esm/icons',
            camel2DashComponentName: false
          }]
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    }
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/auth': { target: BACKEND, changeOrigin: true, secure: false },
      '/superadmin': {
        target: BACKEND,
        changeOrigin: true,
        secure: false,
        bypass(req) {
          if (isSuperadminSpaPath(req.url)) return '/index.html';
        },
      },
      '/admin': { target: BACKEND, changeOrigin: true, secure: false },
      '/registration': { target: BACKEND, changeOrigin: true, secure: false },
      '/team': { target: BACKEND, changeOrigin: true, secure: false },
      '/api': { target: BACKEND, changeOrigin: true, secure: false },
      '/docs': { target: BACKEND, changeOrigin: true, secure: false },
      '/openapi.json': { target: BACKEND, changeOrigin: true, secure: false },
    },
  },
});