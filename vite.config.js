import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';

const page = (name) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: page('index.html'),
        explore: page('explore.html'),
        forest: page('forest.html'),
        pond: page('pond.html'),
        food: page('food.html'),
        myname: page('myname.html'),
        hobbies: page('hobbies.html'),
        about: page('about.html'),
      },
    },
  },
});