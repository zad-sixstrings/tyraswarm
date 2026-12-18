import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [svelte()],
  // relative paths: the build runs from any folder or subpath (GitHub Pages, itch.io, a USB stick)
  base: './',
  test: { include: ['src/**/*.test.ts'] },
});
