import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this repository under /drtein-learning/. Set BASE_PATH=/ for a host at the root.
const base = process.env.BASE_PATH ?? '/drtein-learning/';

export default defineConfig({
  base,
  plugins: [react()],
  // `npm run dev:admin` appears under the same address, so both apps share the sample data.
  server: { proxy: { [`${base}admin`]: 'http://localhost:5174' } },
});
