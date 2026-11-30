/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Inline (empty) PostCSS config: stops Vite searching parent folders for a
  // postcss.config.* that belongs to some other project (e.g. one needing Tailwind).
  css: { postcss: {} },
  test: { environment: 'node' },
})
