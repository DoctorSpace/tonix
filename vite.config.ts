import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react()],
  // Иначе на Windows Vite слушает только IPv6 и 127.0.0.1 не открывается
  server: { host: '127.0.0.1' },
});
