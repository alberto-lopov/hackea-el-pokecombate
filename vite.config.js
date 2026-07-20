import { defineConfig } from 'vite';

// La aplicación de ejercicios vive bajo src/ (ver CLAUDE.md). Vite toma src/
// como raíz del sitio y deja la build en dist/ en la raíz del repositorio.
export default defineConfig({
  root: 'src',
  // GitHub Pages sirve el sitio bajo /<repo>/, así que las rutas de los
  // assets de la build deben resolver ahí.
  base: '/hackea-el-pokecombate/',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});
