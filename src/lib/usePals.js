import { useEffect, useState } from 'react';

export default function usePals(enabled = true) {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        if (!enabled) return;
        let active = true;
        import('./pals.js')
            .then(() => {
                if (active) setReady(true);
            })
            .catch((error) => console.warn('Could not load pixel characters', error));
        return () => {
            active = false;
        };
    }, [enabled]);
    return enabled && ready;
}
