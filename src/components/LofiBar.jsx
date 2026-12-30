import { useEffect, useRef } from 'react';
import { playback } from '../lib/playback.js';
import './LofiBar.css';

const RADIO_EMBED_URL = 'https://embed.datamind.fm/?layout=mini&theme=transparent';

export default function LofiBar() {
    const frame = useRef(null);
    useEffect(() => {
        const onMessage = (event) => playback.radio(frame.current?.contentWindow, event);
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, []);

    return (
        <aside className='lofi-radio' aria-label='DataMind FM radio'>
            <iframe
                ref={frame}
                className='lofi-radio__iframe'
                src={RADIO_EMBED_URL}
                title='DataMind FM audio player'
                width='320'
                height='64'
                loading='lazy'
                allow='autoplay'
                referrerPolicy='strict-origin-when-cross-origin'
            />
        </aside>
    );
}
