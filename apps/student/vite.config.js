import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this repository under /drtein-learning/. Set BASE_PATH=/ for a host at the root.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/drtein-learning/',
  plugins: [react()],
});
