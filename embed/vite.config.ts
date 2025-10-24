import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@iollm/types': path.resolve(__dirname, '../packages/types/src'),
      '@iollm/core': path.resolve(__dirname, '../packages/core/src'),
      '@iollm/ui': path.resolve(__dirname, '../packages/ui/src'),
      '@iollm/utils': path.resolve(__dirname, '../packages/utils/src'),
    },
  },
  server: {
    port: 3001,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    lib: {
      entry: path.resolve(__dirname, 'src/main.tsx'),
      name: 'ioLLMEmbed',
      fileName: (format) => `iollm-embed.${format}.js`,
    },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
})
