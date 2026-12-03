import { defineConfig } from 'vite';

// En GitHub Pages la web se sirve en /tribu-clases-festivos/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/tribu-clases-festivos/' : '/',
}));
