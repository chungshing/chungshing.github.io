import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlaybackSync } from '../src/lib/playback.js';

const origin = 'https://embed.datamind.fm';
const playing = { isPaused: false, isBuffering: false };

function setup() {
    const sync = createPlaybackSync();
    const calls = [];
    const frame = { postMessage: (...args) => calls.push(args) };
    const radio = (state, overrides) =>
        sync.radio(frame, {
            origin,
            source: frame,
            data: { type: 'dmfm:state', state },
            ...overrides,
        });
    const spotify = (data) => sync.spotify(data, () => calls.push('pause'));
    return { sync, calls, radio, spotify };
}

test('only confirmed Spotify playback stops the radio, once per start', () => {
    const { calls, radio, spotify } = setup();
    radio({ playing: true });
    spotify({ ...playing, isBuffering: true });
    spotify({ ...playing, isPaused: true });
    spotify({});
    assert.deepEqual(calls, []);
    spotify(playing);
    spotify(playing);
    radio({ playing: true, volume: 0.5 });
    assert.deepEqual(calls, [[{ type: 'dmfm:command', command: 'stop' }, origin]]);
});

test('only the real radio starting pauses Spotify, with no automatic resume', () => {
    const { calls, radio, spotify } = setup();
    spotify(playing);
    radio({ playing: true }, { origin: 'https://example.org' });
    radio({ playing: true }, { source: {} });
    radio({ playing: false });
    radio({ playing: true, muted: true });
    assert.deepEqual(calls, []);
    radio({ playing: true, muted: false });
    spotify(playing);
    radio({ playing: false });
    assert.deepEqual(calls, ['pause']);
});

test('leaving Life releases the previous controller', () => {
    const { sync, calls, radio, spotify } = setup();
    spotify(playing);
    sync.clearSpotify();
    radio({ playing: true });
    assert.deepEqual(calls, []);
});
