import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://prv2106.github.io',
  base: '/',
  vite: { plugins: [tailwindcss()] },
});
