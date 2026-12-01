import { defineConfig } from 'vite';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        explore: resolve(__dirname, 'explore.html'),
        forest: resolve(__dirname, 'forest.html'),
        pond: resolve(__dirname, 'pond.html'),
        food: resolve(__dirname, 'food.html'),
        myname: resolve(__dirname, 'myname.html'),
        hobbies: resolve(__dirname, 'hobbies.html'),
        about: resolve(__dirname, 'about.html'),
      },
    },
  },
});