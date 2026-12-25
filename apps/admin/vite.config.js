import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Published beside the student site for the sample. Set ADMIN_BASE_PATH=/ to give it a host of its own.
export default defineConfig({
  base: process.env.ADMIN_BASE_PATH ?? `${process.env.BASE_PATH ?? '/drtein-learning/'}admin/`,
  plugins: [react()],
});
