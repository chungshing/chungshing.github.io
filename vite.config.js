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

        // Give /life its own useful HTML response before the React app hydrates.
        // The app still owns the interactive page; this is the crawlable fallback.
        const html = readFileSync(resolve('dist/index.html'), 'utf8')
            .replace(
                '<title>Chung Shing | Software Engineer</title>',
                '<title>Outside the Screen | Chung Shing</title>'
            )
            .replace(
                /<meta\s+name="description"[^>]*>/,
                '<meta name="description" content="Outside the Screen: travel photos, music, coffee, and moments worth keeping by Chung Shing." />'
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
                '<meta property="og:url" content="https://chungshing.github.io/" />',
                '<meta property="og:url" content="https://chungshing.github.io/life/" />'
            )
            .replace(
                /<header>[\s\S]*?<\/header>/,
                '<header><h1>Outside the Screen</h1><p>A little corner for travel memories, music, good coffee, and moments worth keeping.</p></header>'
            )
            .replace(
                /<nav aria-label="Main navigation">[\s\S]*?<\/nav>/,
                '<nav aria-label="Main navigation"><a href="/">Portfolio</a><a href="#postcards">Postcards</a><a href="#analog-hours">Analog hours</a></nav>'
            )
            .replace(
                /<main id="main-content">[\s\S]*?<\/main>/,
                '<main id="main-content"><section id="postcards"><h2>Postcards</h2><p>Travel photos and small memories from places I have visited.</p></section><section id="analog-hours"><h2>Analog hours</h2><p>A little music, coffee, and time away from the screen.</p></section></main>'
            );

        writeFileSync(resolve(lifeDir, 'index.html'), html);
    },
});

export default defineConfig({
    base: '/',
    plugins: [react(), lifePage()],
});
