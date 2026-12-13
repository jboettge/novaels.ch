import { defineConfig } from 'astro/config';
import keystatic from '@keystatic/astro';
import cloudflare from '@astrojs/cloudflare';
import node from '@astrojs/node';
import react from '@astrojs/react';

// Lokale Entwicklung (`astro dev`) läuft unter Node, damit Keystatic Inhalte lokal speichern kann.
// Build und Deploy verwenden den Cloudflare-Adapter.
const isDev = process.argv.includes('dev');

export default defineConfig({
  site: 'https://www.novaels.ch',
  output: 'server',
  trailingSlash: 'never',
  build: { format: 'file' },
  // Seiten mit Keystatic-Inhalten in Node vorab erzeugen (Dateizugriff), Bilder ohne Cloudflare Images
  adapter: isDev
    ? node({ mode: 'standalone' })
    : cloudflare({ prerenderEnvironment: 'node', imageService: 'passthrough' }),
  integrations: [react(), keystatic()],
  vite: {
    ssr: {
      external: ['node:buffer', 'node:path', 'node:fs', 'node:fs/promises', 'node:os', 'node:crypto'],
    },
  },
});
