import { defineConfig } from 'vite';

// La aplicación de ejercicios vive bajo src/ (ver CLAUDE.md). Vite toma src/
// como raíz del sitio y deja la build en dist/ en la raíz del repositorio.
export default defineConfig({
  root: 'src',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});
