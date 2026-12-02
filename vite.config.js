import { defineConfig } from 'vite';
import vituum from 'vituum';
import pug from '@vituum/vite-plugin-pug';

export default defineConfig({
  // The site lives at https://<user>.github.io/landing-keepsake-vite/,
  // so every asset URL needs this prefix (otherwise CSS and images return 404).
  base: '/landing-keepsake-vite/',
  plugins: [vituum(), pug()],
});
