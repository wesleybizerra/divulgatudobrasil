import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-ui': ['framer-motion', 'lucide-react'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-forms': ['react-hook-form', '@hookform/resolvers', 'zod'],
          'vendor-utils': ['date-fns'],

          // Admin pages chunked together
          'pages-admin': [
            './src/pages/admin/AdminDashboard.tsx',
            './src/pages/admin/AdminUsers.tsx',
            './src/pages/admin/AdminPosts.tsx',
            './src/pages/admin/AdminCategories.tsx',
            './src/pages/admin/AdminReports.tsx',
            './src/pages/admin/AdminSettings.tsx',
            './src/layouts/AdminLayout.tsx',
          ],

          // Auth pages
          'pages-auth': [
            './src/pages/auth/Login.tsx',
            './src/pages/auth/Register.tsx',
            './src/pages/auth/ForgotPassword.tsx',
            './src/pages/auth/ResetPassword.tsx',
            './src/pages/auth/AuthCallback.tsx',
          ],

          // Main feature pages
          'pages-main': [
            './src/pages/Home.tsx',
            './src/pages/Categories.tsx',
            './src/pages/Category.tsx',
            './src/pages/Profile.tsx',
            './src/pages/CreatePost.tsx',
            './src/pages/PostDetail.tsx',
            './src/pages/Dashboard.tsx',
            './src/pages/Feed.tsx',
            './src/pages/Search.tsx',
            './src/pages/EditProfile.tsx',
          ],

          // Components
          'components-layout': [
            './src/layouts/Header.tsx',
            './src/layouts/Footer.tsx',
            './src/layouts/MainLayout.tsx',
          ],
          'components-ui': [
            './src/components/ui/Toaster.tsx',
          ],
          'components-cinematic': [
            './src/components/CinematicBackground.tsx',
          ],
        },
        // Ensure consistent chunk naming
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/\.(png|jpe?g|gif|svg|webp|avif)$/.test(assetInfo.name)) {
            return `assets/images/[name]-[hash].${ext}`;
          }
          if (/\.(woff2?|eot|ttf|otf)$/.test(assetInfo.name)) {
            return `assets/fonts/[name]-[hash].${ext}`;
          }
          if (/\.css$/.test(assetInfo.name)) {
            return `assets/css/[name]-[hash].${ext}`;
          }
          return `assets/[name]-[hash].${ext}`;
        },
      },
    },
    // Enable CSS code splitting
    cssCodeSplit: true,
    // Minify options
    minify: 'esbuild',
    esbuild: {
      drop: ['console', 'debugger'],
      legalComments: 'none',
    },
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'lucide-react',
      '@supabase/supabase-js',
      'react-hook-form',
      'zod',
      'date-fns',
    ],
  },
})