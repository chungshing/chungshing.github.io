const radioOrigin = 'https://embed.datamind.fm';

// Both embeds repeat their state. Only a transition into playback wins,
// so a late progress update can't interrupt the player that just started.
export function createPlaybackSync() {
    let radioFrame = null;
    let pauseSpotify = null;

    return {
        radio(frame, { origin, source, data }) {
            if (!frame || origin !== radioOrigin || source !== frame || data?.type !== 'dmfm:state')
                return;
            const state = data.state;
            if (!state || typeof state.playing !== 'boolean') return;
            const audible =
                state.playing && !state.muted && state.volume !== 0 && data.nowPlaying !== null;
            if (audible && !radioFrame) pauseSpotify?.();
            radioFrame = audible ? frame : null;
        },
        spotify(data, pause) {
            const playing = data.isPaused === false && data.isBuffering === false;
            if (playing && !pauseSpotify) {
                radioFrame?.postMessage({ type: 'dmfm:command', command: 'stop' }, radioOrigin);
                pauseSpotify = pause;
            }
            if (data.isPaused) pauseSpotify = null;
            return playing;
        },
        clearSpotify() {
            pauseSpotify = null;
        },
    };
}

export const playback = createPlaybackSync();
