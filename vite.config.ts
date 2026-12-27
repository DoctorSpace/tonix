import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { exercises, pictureOf } from './src/data/exercises';

/** Список файлов, которые public/sw.js хранит на устройстве для работы без сети */
const precache = (): Plugin => ({
  name: 'precache',
  apply: 'build',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const files = [
        './',
        './manifest.webmanifest',
        './favicon.svg',
        './icon-192.png',
        ...exercises
          .filter(({ removed }) => !removed)
          .flatMap((exercise) => [pictureOf(exercise, 1), pictureOf(exercise, 2)]),
        ...Object.keys(bundle)
          .filter((name) => name.startsWith('assets/'))
          .map((name) => `./${name}`),
      ];
      this.emitFile({
        type: 'asset',
        fileName: 'precache.js',
        source: `self.FILES = ${JSON.stringify([...new Set(files)])};\n`,
      });
    },
  },
});

export default defineConfig({
  base: './',
  plugins: [react(), precache()],
  // Иначе на Windows Vite слушает только IPv6 и 127.0.0.1 не открывается
  server: { host: '127.0.0.1' },
});
