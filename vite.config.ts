import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      // Make sure Vite processes the public directory properly
      input: {
        main: resolve(__dirname, 'index.html'),
      },
    },
  },
  // Specify files to copy to the build output
  publicDir: 'public',
});
