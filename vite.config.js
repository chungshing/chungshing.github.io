import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const lifePage = {
    name: 'life-page',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
        const index = bundle['index.html'];
        if (!index || index.type !== 'asset') throw new Error('Missing index.html for Life page');

        for (const family of ['caveat', 'fira-code', 'lora']) {
            this.emitFile({
                type: 'asset',
                fileName: 'fonts/' + family + '-LICENSE.txt',
                source: readFileSync(
                    'node_modules/@fontsource-variable/' + family + '/LICENSE',
                    'utf8'
                ),
            });
        }
        // Start the route's critical requests before React mounts.
        let html = String(index.source);
        index.source = html.replace(
            '</head>',
            '<link rel="preload" href="/coder.webp" as="image" fetchpriority="high" /></head>'
        );
        const life = Object.values(bundle).find(
            (file) => file.type === 'chunk' && file.facadeModuleId?.endsWith('/Life/Life.jsx')
        );
        const headingFont = Object.keys(bundle).find((file) =>
            file.startsWith('assets/caveat-latin-wght-normal-')
        );
        if (headingFont)
            html = html.replace(
                '</head>',
                '<link rel="preload" href="/' +
                    headingFont +
                    '" as="font" type="font/woff2" crossorigin /></head>'
            );
        if (life) {
            const hints = [
                '<link rel="modulepreload" href="/' + life.fileName + '" />',
                ...Array.from(
                    life.viteMetadata?.importedCss ?? [],
                    (file) => '<link rel="stylesheet" crossorigin href="/' + file + '" />'
                ),
            ];
            html = html.replace('</head>', hints.join('\n') + '</head>');
        }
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
