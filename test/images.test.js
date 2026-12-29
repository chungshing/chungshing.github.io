import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { coderSrcSet, portraitSrcSet } from '../src/data/images.js';
import { HERO } from '../src/pages/Life/content.js';

test('each responsive candidate points to a local WebP in ascending width order', () => {
    for (const set of [coderSrcSet, ...HERO.map((item) => portraitSrcSet(item.src))]) {
        let previous = 0;
        for (const candidate of set.split(', ')) {
            const [path, descriptor] = candidate.split(' ');
            const file = readFileSync(new URL('../public' + path, import.meta.url));
            assert.equal(file.toString('ascii', 8, 12), 'WEBP', path);
            assert.match(descriptor, /^\d+w$/);
            const width = parseInt(descriptor, 10);
            assert.ok(width > previous, path);
            previous = width;
        }
    }
});

test('Life polaroids have distinct descriptions and visible captions', () => {
    for (const item of HERO) {
        assert.ok(item.alt?.trim());
        assert.ok(item.cap?.trim());
        assert.notEqual(item.alt, item.cap);
    }
});
