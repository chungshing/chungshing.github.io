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
            .replace('<title>Chung Shing | Software Engineer</title>', '<title>Outside the Screen | Chung Shing</title>')
            .replace(
                'content="Chung Shing is a software engineer in Singapore who enjoys building practical applications, exploring ideas, and learning how systems work."',
                'content="Outside the Screen: travel photos, music, coffee, and moments worth keeping by Chung Shing."'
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
                '<header>\n                <h1>Chung Shing — Software Engineer</h1>\n                <p>Building things, chasing interests, enjoying the ride.</p>\n            </header>',
                '<header>\n                <h1>Outside the Screen</h1>\n                <p>A little corner for travel memories, music, good coffee, and moments worth keeping.</p>\n            </header>'
            )
            .replace(
                '<nav aria-label="Main navigation">\n                <a href="#about">About</a>\n                <a href="#experience">Journey</a>\n                <a href="#projects">Featured work</a>\n                <a href="#contact">Contact</a>\n                <a href="/life/">Outside the screen</a>\n            </nav>',
                '<nav aria-label="Main navigation">\n                <a href="/">Portfolio</a>\n                <a href="#postcards">Postcards</a>\n                <a href="#analog-hours">Analog hours</a>\n            </nav>'
            )
            .replace(
                '<main id="main-content">\n                <section id="about">\n                    <h2>About</h2>\n                    <p>\n                        I\'m a software engineer based in Singapore. I enjoy figuring out how\n                        applications work and turning ideas into useful software.\n                    </p>\n                </section>',
                '<main id="main-content">\n                <section id="postcards">\n                    <h2>Postcards</h2>\n                    <p>Travel photos and small memories from places I have visited.</p>\n                </section>\n                <section id="analog-hours">\n                    <h2>Analog hours</h2>\n                    <p>A little music, coffee, and time away from the screen.</p>\n                </section>'
            );

        writeFileSync(resolve(lifeDir, 'index.html'), html);
    },
});

export default defineConfig({
    base: '/',
    plugins: [react(), lifePage()],
});
