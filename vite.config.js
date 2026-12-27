import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for FinTrack (React + JSX).
export default defineConfig({
  plugins: [react()],
});
