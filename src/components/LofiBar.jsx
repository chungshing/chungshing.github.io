import { useEffect, useRef, useState } from 'react';
import { Radio, X } from 'lucide-react';
import { playback } from '../lib/playback.js';
import './LofiBar.css';

const RADIO_EMBED_URL = 'https://embed.datamind.fm/?layout=mini&theme=transparent';

export default function LofiBar() {
    const frame = useRef(null);
    const [expanded, setExpanded] = useState(false);
    useEffect(() => {
        const onMessage = (event) => playback.radio(frame.current?.contentWindow, event);
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, []);

    return (
        <aside className='lofi-radio' aria-label='DataMind FM radio'>
            <button
                type='button'
                className='lofi-radio__toggle'
                aria-label='DataMind FM player'
                aria-expanded={expanded}
                aria-controls='radio-player'
                onClick={() => setExpanded(!expanded)}
            >
                {expanded ? <X size={20} /> : <Radio size={20} />}
            </button>
            <iframe
                id='radio-player'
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
