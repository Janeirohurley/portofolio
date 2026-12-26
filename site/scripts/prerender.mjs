// Écrit le texte du site directement dans index.html : lisible avant le JavaScript, et par les moteurs de recherche.
import { build } from 'vite';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
await build({ logLevel: 'error', build: { ssr: 'src/server.tsx', outDir: '.ssr' } });
const { render } = await import(new URL('../.ssr/server.js', import.meta.url));
const file = new URL('../../dist/index.html', import.meta.url);
writeFileSync(file, readFileSync(file, 'utf8').replace('<!--app-->', render()));
rmSync(new URL('../.ssr', import.meta.url), { recursive: true });
