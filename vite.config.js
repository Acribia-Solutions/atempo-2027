import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` : site à héberger. `npm run build:single` : une seule page HTML autonome, pour un aperçu.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [viteSingleFile()] : [],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    chunkSizeWarningLimit: 900,
    rolldownOptions: { input: mode === 'single' ? 'index.html' : ['index.html', 'mentions-legales.html'] },
  },
}));
