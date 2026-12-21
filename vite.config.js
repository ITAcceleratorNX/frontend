import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import { resolve } from 'path'
import { writeFileSync, mkdirSync } from 'fs'

// Определение порта с учетом переменной окружения
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 5173;

// ВАЖНО: Если меняете API URL, обновите также src/shared/config/api.js
// Proxy target для development (должен совпадать с DEVELOPMENT_API_URL в api.js)
// Можно задать через переменную окружения: VITE_API_URL=http://localhost:3000
const API_PROXY_TARGET = process.env.VITE_API_URL || 'https://api.extraspace.kz';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic', 
      fastRefresh: true,
      include: ['**/*.jsx', '**/*.js']
    }),
    {
      name: 'generate-redirects',
      closeBundle() {
        mkdirSync('dist', { recursive: true });
        writeFileSync(
          'dist/_redirects',
          [
            '# SEO redirects',
            '/index.html  /  301!',
            '/index-2.html  /  301!',
            '/moving.html  /hranenie-pri-pereezde  301!',
            '/moving  /hranenie-pri-pereezde  301!',
            '/kk  /  301!',
            '/kk/individual-storage  /individual-storage  301!',
            '/kk/cloud-storage  /cloud-storage  301!',
            '/kk/storage-room  /storage-room  301!',
            '/kk/moving  /hranenie-pri-pereezde  301!',
            '/privacy-policy2  /privacy-policy  301!',
            '/*/  /:splat  301!',
            '# Cabinet / auth SPA',
            '/personal-account/*  /index.html  200',
            '/login  /index.html  200',
            '/login/*  /index.html  200',
            '/admin/*  /index.html  200',
            '/manager/*  /index.html  200',
            '/user/*  /index.html  200',
            '/thank-you  /index.html  200',
            '/lp/*  /index.html  200',
            '# Unknown public URLs → HTTP 404 (incl. /personal-storage/*, /business-storage/*)',
            '/*  /404.html  404',
            '',
          ].join('\n'),
        );
        console.log('✓ _redirects file has been created');
      }
    }
  ],
base: '/',
server: {
  host: '0.0.0.0',
  port: PORT,
  proxy: {
    '/api': {
      target: API_PROXY_TARGET,
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
      secure: false,
      configure: (proxy, _options) => {
        proxy.on('error', (err, _req, _res) => {
          console.log('proxy error', err);
        });
        proxy.on('proxyReq', (proxyReq, req, _res) => {
          console.log('Sending Request to the Target:', req.method, req.url);
        });
        proxy.on('proxyRes', (proxyRes, req, _res) => {
          console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
        });
      },
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,PATCH,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
        'Access-Control-Allow-Credentials': 'true'
      }
    }
  }
},
  css: {
    postcss: {
      plugins: [
        tailwindcss,
        autoprefixer,
      ],
    },
  },
  build: {
    chunkSizeWarningLimit: 1500,
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'scheduler'],
          'vendor-router': ['react-router-dom'],
          'vendor-state': ['zustand', '@tanstack/react-query'],
          'vendor-ui': ['lucide-react', '@radix-ui/react-accordion', '@radix-ui/react-dialog', '@radix-ui/react-label', '@radix-ui/react-slot'],
          'vendor-notifications': ['react-toastify', 'react-hot-toast'],
          'vendor-maps': ['leaflet', 'react-leaflet']
        }
      }
    }
  },
  define: {
    'process.env': {}
  },
  resolve: {
    extensions: ['.js', '.jsx', '.json'],
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', '@tanstack/react-query', 'zustand']
  }
})