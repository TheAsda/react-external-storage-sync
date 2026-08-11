import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  // Serve assets from the repo subpath on GitHub Pages, root everywhere else.
  base: process.env.GITHUB_ACTIONS ? '/react-external-storage-sync/' : '/',
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
