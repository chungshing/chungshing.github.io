import HomeShell from './src/pages/Home/HomeShell.jsx';
import { coderSizes, coderSrcSet, portraitSizes, portraitSrcSet } from './src/data/images.js';
import { HERO } from './src/pages/Life/content.js';
import { renderToString } from 'react-dom/server';
import { createElement, Suspense } from 'react';
import { LifeShell } from './src/pages/Life/LifeIntro.jsx';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const portfolioPages = {
    name: 'portfolio-pages',
    enforce: 'post',
    configurePreviewServer(server) {
        // Serve the same pre-rendered document for both supported Life URLs.
        server.middlewares.use((req, _res, next) => {
            req.url = req.url.replace(/^\/life(?=\?|$)/, '/life/');
            next();
        });
    },
    generateBundle(_, bundle) {
        const index = bundle['index.html'];
        if (!index || index.type !== 'asset') throw new Error('Missing index.html for portfolio');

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

        const life = Object.values(bundle).find(
            (file) => file.type === 'chunk' && file.facadeModuleId?.endsWith('/Life/Life.jsx')
        );
        // Life only needs Caveat and Lora above the fold.
        const fonts = Object.keys(bundle).filter((file) =>
            /^assets\/(caveat|lora|fira-code)-latin-wght-normal-/.test(file)
        );
        const preloads = fonts.map(
            (file) =>
                '<link rel="preload" href="/' +
                file +
                '" as="font" type="font/woff2" crossorigin />'
        );
        const preloadImage = (sources, sizes, media = '') =>
            `<link rel="preload" as="image" imagesrcset="${sources}" imagesizes="${sizes}"${media ? ` media="${media}"` : ''} fetchpriority="high" />`;
        // Mobile browsers need the viewport before choosing an image candidate.
        const viewport = /<meta name="viewport"[^>]*>/;
        index.source = html.replace(
            viewport,
            '$&' + preloadImage(coderSrcSet, coderSizes, '(min-width: 600px)') + preloads.join('\n')
        );
        index.source = index.source.replace(
            /<div id="root">[\s\S]*?<\/div>/,
            '<div id="root" data-page="home">' + renderToString(createElement(HomeShell)) + '</div>'
        );
        html = html.replace(
            viewport,
            '$&' +
                preloadImage(portraitSrcSet(HERO[0].src), portraitSizes) +
                preloads.filter((link) => !link.includes('fira-code')).join('\n')
        );
        if (life) {
            const hints = [
                '<link rel="preconnect" href="https://wsrv.nl" />',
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
                '<div id="root" data-page="life">' +
                    renderToString(createElement(Suspense, null, createElement(LifeShell))) +
                    '</div>',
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
    plugins: [react(), portfolioPages],
});
