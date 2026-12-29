import { useEffect, useState } from 'react';

export default function usePals(enabled = true) {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        if (!enabled) return;
        let active = true;
        // Give the notebook layout and its critical images the first turn.
        function load() {
            import('./pals.js')
                .then(() => {
                    if (active) setReady(true);
                })
                .catch((error) => console.warn('Could not load pixel characters', error));
        }
        const idle = window.requestIdleCallback?.(load, { timeout: 1000 });
        if (idle === undefined) load();
        return () => {
            active = false;
            if (idle !== undefined) window.cancelIdleCallback(idle);
        };
    }, [enabled]);
    return enabled && ready;
}
