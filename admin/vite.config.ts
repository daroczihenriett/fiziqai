import {defineConfig} from 'vite';

import {patchCms} from './patchCms';

// Bundles the editor into static/admin, which Docusaurus copies to /admin on the site.
// It is not a Docusaurus page, because the styles of the site would interfere with the editor.
export default defineConfig({
  root: import.meta.dirname,
  base: './',
  plugins: [patchCms()],
  build: {
    outDir: '../static/admin',
    emptyOutDir: true,
    // Browsers that know light-dark(), which the editor uses for its two colour schemes
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    chunkSizeWarningLimit: 4000,
  },
});
