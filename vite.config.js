import react from '@vitejs/plugin-react';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const lifePage = () => ({
    name: 'life-page',
    apply: 'build',
    closeBundle() {
        const lifeDir = resolve('dist/life');
        mkdirSync(lifeDir, { recursive: true });

        // Provide route-specific metadata and a minimal fallback before React loads.
        const html = readFileSync(resolve('dist/index.html'), 'utf8')
            .replace(
                '<title>Chung Shing | Software Engineer</title>',
                '<title>Outside the Screen | Chung Shing</title>'
            )
            .replace(
                /<meta\s+name="description"[^>]*>/,
                '<meta name="description" content="Outside the Screen: a personal collection of travel memories, music, and coffee." />'
            )
            .replace(
                '<link rel="canonical" href="https://chungshing.github.io/" />',
                '<link rel="canonical" href="https://chungshing.github.io/life/" />'
            )
            .replace(
                '<meta property="og:title" content="Chung Shing | Software Engineer" />',
                '<meta property="og:title" content="Outside the Screen | Chung Shing" />'
            )
            .replace(
                /<meta\s+property="og:description"[^>]*>/,
                '<meta property="og:description" content="Outside the Screen: a personal collection of travel memories, music, and coffee." />'
            )
            .replace(
                '<meta property="og:url" content="https://chungshing.github.io/" />',
                '<meta property="og:url" content="https://chungshing.github.io/life/" />'
            )
            .replace(
                /<div id="root">[\s\S]*?<\/div>/,
                '<div id="root"><main><h1>Outside the Screen</h1><p>A little corner for the places I’ve been, things I’ve enjoyed, and moments worth keeping. Loading page…</p></main></div>'
            );

        writeFileSync(resolve(lifeDir, 'index.html'), html);
    },
});

export default defineConfig({
    base: '/',
    plugins: [react(), lifePage()],
});
