import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const lifePage = {
    name: 'life-page',
    apply: 'build',
    generateBundle(_, bundle) {
        const index = bundle['index.html'];
        if (!index || index.type !== 'asset') return;

        let html = String(index.source);
        const replacements = [
            [/<title>.*?<\/title>/, '<title>Outside the Screen | Chung Shing</title>'],
            [
                /<meta name="description"[^>]*>/,
                '<meta name="description" content="Outside the Screen: a personal collection of travel memories, music, and coffee." />',
            ],
            [
                /<link rel="canonical"[^>]*>/,
                '<link rel="canonical" href="https://chungshing.github.io/life/" />',
            ],
            [
                /<meta property="og:title"[^>]*>/,
                '<meta property="og:title" content="Outside the Screen | Chung Shing" />',
            ],
            [
                /<meta property="og:description"[^>]*>/,
                '<meta property="og:description" content="Outside the Screen: a personal collection of travel memories, music, and coffee." />',
            ],
            [
                /<meta property="og:url"[^>]*>/,
                '<meta property="og:url" content="https://chungshing.github.io/life/" />',
            ],
            [
                /<div id="root">[\s\S]*?<\/div>/,
                '<div id="root"><main><h1>Outside the Screen</h1><p>A little corner for the places I’ve been, things I’ve enjoyed, and moments worth keeping. Loading page…</p></main></div>',
            ],
        ];

        for (const [pattern, replacement] of replacements) {
            html = html.replace(pattern, replacement);
        }

        this.emitFile({
            type: 'asset',
            fileName: 'life/index.html',
            source: html,
        });
    },
};

export default defineConfig({
    base: '/',
    plugins: [react(), lifePage],
});
