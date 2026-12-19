import { LifeIntro, doodle } from './LifeIntro.jsx';
import { PiixPal } from 'piixpal/react';
import {
    lazy,
    Suspense,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import SiteFooter from '../../components/SiteFooter.jsx';
import { Link } from '../../lib/router.jsx';
import { ASSETS, palScript } from '../../data/site.js';
import { HERO, LINKS, RECEIPT, TRACKS, TRIPS } from './content.js';
import './life.css';
const PixelBattle = lazy(() => import('./PixelBattle.jsx'));

function DesktopBattle() {
    const [enabled, setEnabled] = useState(false);
    useEffect(() => {
        const query = window.matchMedia(
            '(min-width: 1000px) and (prefers-reduced-motion: no-preference)'
        );
        const sync = () => setEnabled(query.matches);
        sync();
        query.addEventListener('change', sync);
        return () => query.removeEventListener('change', sync);
    }, []);
    return enabled ? (
        <Suspense fallback={null}>
            <PixelBattle />
        </Suspense>
    ) : null;
}

const WIDTHS = [240, 360, 480, 640, 800];

function webpSources(url) {
    const source = encodeURIComponent(url);
    return WIDTHS.map(
        (w) => `https://wsrv.nl/?url=${source}&w=${w}&we&output=webp&q=75 ${w}w`
    ).join(', ');
}

// Removing the failed candidates lets the browser use the original src.
function fallbackToOriginal(event) {
    event.currentTarget.removeAttribute('srcset');
}

const GRID_SIZES = '(max-width: 659px) calc(50vw - 40px), (max-width: 1080px) 28vw, 310px';

const TONES = [
    ['#A3A97C', '#66652F'],
    ['#A3A97C', '#4F5226'],
    ['#8FC4BE', '#2F6F6B'],
    ['#6F7F8C', '#2E2218'],
    ['#8A9A5B', '#3F4A22'],
    ['#2F4A5A', '#79B3AD'],
];

// Newest first by `date` ('Mar 2026'); ties keep the order in content.js. Year-only dates count as January.
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const when = (d = '') => {
    const y = Number((d.match(/\d{4}/) || [0])[0]);
    const m = MONTHS.indexOf(((d.match(/[A-Za-z]{3}/) || [''])[0] || '').toLowerCase());
    return y * 12 + Math.max(m, 0);
};
const SORTED = TRIPS.map((t, i) => [t, i])
    .sort((a, b) => when(b[0].date) - when(a[0].date) || a[1] - b[1])
    .map(([t]) => t);

// Rough card height (in column widths) used to drop each photo into the shortest column.
const heightOf = (t) => {
    const [a, b] = String(t.crop || t.ratio || '3/4')
        .split('/')
        .map(Number);
    return b / a + 0.3;
};

const urlFor = (src) => {
    if (!src) return null;
    return /^https?:/.test(src) ? src : `${ASSETS}/life/${src}`;
};
const tone = (i) => TONES[i % TONES.length];
const label = (t) => (t.place ? `${t.place}, ${t.date} — ${t.cap}` : t.cap);

function useReveal() {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (!('IntersectionObserver' in window)) return el.classList.add('in');
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    el.classList.add('in');
                    io.disconnect();
                }
            },
            { threshold: 0.12 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return ref;
}

function Reveal({ className = '', children }) {
    const ref = useReveal();
    return (
        <div ref={ref} className={`lf-rv ${className}`}>
            {children}
        </div>
    );
}

function Photo({ item, index, onOpen, eager = false, sizes = GRID_SIZES, load = true }) {
    const [natural, setNatural] = useState(null);
    const url = urlFor(item.src);
    const [a, b] = tone(index);
    return (
        <button
            type='button'
            className='lf-ph'
            style={{ aspectRatio: item.crop || natural || item.ratio || '3/4', '--a': a, '--b': b }}
            onClick={onOpen}
            aria-label={`Enlarge: ${item.alt || label(item)}`}
        >
            {url && load && (
                <img
                    src={url}
                    srcSet={webpSources(url)}
                    sizes={sizes}
                    alt={item.alt || label(item)}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding='async'
                    onLoad={(e) =>
                        !item.crop &&
                        setNatural(
                            `${e.currentTarget.naturalWidth}/${e.currentTarget.naturalHeight}`
                        )
                    }
                    onError={fallbackToOriginal}
                />
            )}
        </button>
    );
}

const destinations = { SG: 'Singapore', JP: 'Japan', MY: 'Malaysia' };
const countries = [...new Set(TRIPS.map((item) => item.country).filter(Boolean))];

function Stamp({ code, collected }) {
    return (
        <span className={'lf-postmark ' + (collected ? 'is-inked' : '')} data-country={code}>
            <b>{code}</b>
            {destinations[code]}
        </span>
    );
}

function Lightbox({ view, onClose, onNav, newStamp }) {
    const ref = useRef(null);
    const open = view !== null;
    useEffect(() => {
        const d = ref.current;
        if (open && !d.open) d.showModal();
        if (!open && d.open) d.close();
    }, [open]);
    useEffect(() => {
        if (!open) return;
        const k = (e) => {
            if (e.key === 'ArrowRight') onNav(1);
            if (e.key === 'ArrowLeft') onNav(-1);
        };
        window.addEventListener('keydown', k);
        return () => window.removeEventListener('keydown', k);
    }, [open, onNav]);

    const item = open ? view.list[view.i] : null;
    const url = item && urlFor(item.src);
    const [a, b] = tone(open ? view.i : 0);
    return (
        <dialog
            ref={ref}
            className='lf-lb'
            onClose={onClose}
            onClick={(e) => e.target === ref.current && onClose()}
            aria-label='Photo viewer'
        >
            {item && (
                <>
                    <div className='lf-lb-stage'>
                        {newStamp && (
                            <span className='lf-arrival' key={newStamp} role='status'>
                                Stamp collected <Stamp code={newStamp} collected />
                            </span>
                        )}
                        {url ? (
                            <img src={url} alt={item.alt || label(item)} />
                        ) : (
                            <div
                                className='lf-lb-ph'
                                style={{
                                    aspectRatio: item.crop || item.ratio || '3/4',
                                    '--a': a,
                                    '--b': b,
                                }}
                            />
                        )}
                    </div>
                    <p className='lf-lb-cap' role='status'>
                        {label(item)}
                    </p>
                    {view.list.length > 1 && (
                        <div className='lf-lb-nav'>
                            <button
                                type='button'
                                onClick={() => onNav(-1)}
                                aria-label='Previous photo'
                            >
                                ‹
                            </button>
                            <button type='button' onClick={() => onNav(1)} aria-label='Next photo'>
                                ›
                            </button>
                        </div>
                    )}
                    <button type='button' className='lf-lb-x' onClick={onClose} aria-label='Close'>
                        ×
                    </button>
                </>
            )}
        </dialog>
    );
}

function Polaroids({ onOpen }) {
    const drag = useRef(null);
    const moved = useRef(false);
    const layer = useRef(3);
    const stackRef = useRef(null);
    useEffect(() => {
        const stack = stackRef.current;
        const observer = new ResizeObserver(() => {
            for (const card of stack.querySelectorAll('figure')) {
                if (card.style.left) position(card, card.offsetLeft, card.offsetTop);
            }
        });
        observer.observe(stack);
        return () => observer.disconnect();
    }, []);
    function position(card, x, y) {
        const stack = card.parentElement;
        const limit = (n, max) => Math.max(0, Math.min(max, n));
        card.style.left = limit(x, stack.clientWidth - card.offsetWidth) + 'px';
        card.style.top = limit(y, stack.clientHeight - card.offsetHeight) + 'px';
        card.style.right = 'auto';
    }
    function start(e) {
        if (!e.isPrimary || e.button !== 0) return;
        moved.current = false;
        const card = e.currentTarget;
        card.style.zIndex = ++layer.current;
        if (e.pointerType === 'touch' && e.target.closest('button')) return;
        drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            left: card.offsetLeft,
            top: card.offsetTop,
        };
        e.target.setPointerCapture(e.pointerId);
    }
    function move(e) {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
        if (!moved.current && Math.hypot(dx, dy) < 6) return;
        moved.current = true;
        e.currentTarget.classList.add('dragging');
        position(e.currentTarget, d.left + dx, d.top + dy);
    }
    function end(e) {
        if (drag.current?.id !== e.pointerId) return;
        drag.current = null;
        e.currentTarget.classList.remove('dragging');
    }
    function keyboard(e) {
        const delta = {
            ArrowLeft: [-16, 0],
            ArrowRight: [16, 0],
            ArrowUp: [0, -16],
            ArrowDown: [0, 16],
        }[e.key];
        if (!delta) return;
        e.preventDefault();
        const card = e.currentTarget;
        card.style.zIndex = ++layer.current;
        position(card, card.offsetLeft + delta[0], card.offsetTop + delta[1]);
    }
    function reset() {
        stackRef.current
            .querySelectorAll('figure')
            .forEach((card) => card.removeAttribute('style'));
        layer.current = 3;
    }
    return (
        <div className='lf-stack' ref={stackRef}>
            {HERO.slice(0, 3).map((h, i) => (
                <figure
                    key={i}
                    onPointerDown={start}
                    onPointerMove={move}
                    onPointerUp={end}
                    onPointerCancel={end}
                    onLostPointerCapture={end}
                    onClickCapture={(e) => {
                        if (e.detail && moved.current) e.stopPropagation();
                    }}
                    onKeyDown={keyboard}
                    className={`lf-pol lf-p${i + 1}`}
                >
                    {i === 0 && <span className='lf-tape' />}
                    <Photo
                        item={h}
                        index={i}
                        onOpen={() => onOpen(HERO, i)}
                        eager
                        sizes='(max-width: 760px) calc(50vw - 42px), (max-width: 1080px) 21vw, 214px'
                    />
                    <figcaption>{h.cap}</figcaption>
                </figure>
            ))}
            <div className='lf-arrange lf-hand'>
                <span className='lf-drag-hint'>
                    ↖ drag <span>the captions</span>
                    <span>me around</span>
                </span>
                <button type='button' className='lf-reset' onClick={reset}>
                    ↺ reset
                </button>
            </div>
        </div>
    );
}

let spotifyApi;
function loadSpotify() {
    return (spotifyApi ??= new Promise((resolve, reject) => {
        window.onSpotifyIframeApiReady = resolve;
        const script = document.createElement('script');
        script.src = 'https://open.spotify.com/embed/iframe-api/v1';
        script.onerror = () => {
            spotifyApi = null;
            reject(new Error('Spotify unavailable'));
        };
        document.head.append(script);
    }));
}

function Cassette() {
    const [index, setIndex] = useState(0);
    const [enabled, setEnabled] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [failed, setFailed] = useState(false);
    const host = useRef(null);
    const player = useRef(null);
    const track = TRACKS[index];
    useEffect(() => {
        if (!enabled) return;
        let active = true;
        const node = host.current;
        const slot = document.createElement('div');
        node.append(slot);
        loadSpotify()
            .then((api) => {
                if (!active) return;
                api.createController(
                    slot,
                    { width: '100%', height: 80, uri: 'spotify:track:' + track.spotify },
                    (controller) => {
                        if (!active) {
                            controller.destroy();
                            return;
                        }
                        player.current = controller;
                        controller.addListener('ready', () => {
                            if (active) controller.play();
                        });
                        controller.addListener('playback_update', ({ data }) => {
                            if (active) setPlaying(!data.isPaused && !data.isBuffering);
                        });
                    }
                );
            })
            .catch(() => {
                if (active) setFailed(true);
            });
        return () => {
            active = false;
            player.current?.destroy();
            player.current = null;
            node.replaceChildren();
        };
    }, [enabled, track]);
    function select(step) {
        setPlaying(false);
        setIndex((i) => (i + step + TRACKS.length) % TRACKS.length);
    }
    function toggle() {
        if (!enabled) setEnabled(true);
        else player.current?.togglePlay();
    }
    return (
        <>
            <button
                type='button'
                className='lf-tape-button'
                aria-label={enabled ? 'Toggle playback' : 'Open Spotify player'}
                onClick={toggle}
                data-playing={playing}
            >
                <svg
                    viewBox='0 0 360 230'
                    role='img'
                    aria-label='Cassette tape'
                    className='lf-cassette'
                >
                    <rect
                        x='4'
                        y='4'
                        width='352'
                        height='222'
                        rx='14'
                        fill='#3F7F7B'
                        stroke='#3A2819'
                        strokeWidth='3'
                    />
                    <g fill='#3A2819'>
                        <circle cx='18' cy='18' r='5' />
                        <circle cx='342' cy='18' r='5' />
                        <circle cx='18' cy='212' r='5' />
                        <circle cx='342' cy='212' r='5' />
                    </g>
                    <rect x='28' y='28' width='304' height='104' rx='6' fill='#F5ECD7' />
                    <rect x='28' y='28' width='304' height='26' rx='6' fill='#2F6F6B' />
                    <text
                        x='42'
                        y='47'
                        fontFamily='Caveat,cursive'
                        fontWeight='700'
                        fontSize='24'
                        fill='#F5ECD7'
                    >
                        Side A — late nights
                    </text>
                    <g fontFamily='Caveat,cursive' fontWeight='700' fontSize='22' fill='#3A2819'>
                        {TRACKS.slice(0, 3).map((t, i) => (
                            <text
                                key={i}
                                fill={index === i ? '#126660' : '#584836'}
                                x='44'
                                y={79 + i * 23}
                            >
                                {i === index ? '▸' : i + 1 + '.'} {t.song} · {t.artist}
                            </text>
                        ))}
                    </g>
                    <path
                        d='M262 42q14-9 28 0t28 0'
                        stroke='#F5ECD7'
                        strokeWidth='3'
                        fill='none'
                        strokeLinecap='round'
                    />
                    <rect x='84' y='142' width='192' height='50' rx='25' fill='#2E2218' />
                    <path d='M128 152h104M128 176h104' stroke='#8A6A3E' strokeWidth='2' />
                    <g fill='#F5ECD7' stroke='#F5ECD7' strokeWidth='2' strokeLinecap='round'>
                        {[128, 232].map((cx) => (
                            <g className='lf-reel' key={cx}>
                                <circle cx={cx} cy='167' r='17' stroke='none' />
                                <circle cx={cx} cy='167' r='6' fill='#2E2218' stroke='none' />
                                <path
                                    d={`M${cx} 150v6M${cx} 178v6M${cx - 17} 167h6M${cx + 11} 167h6`}
                                    stroke='#2E2218'
                                />
                            </g>
                        ))}
                    </g>
                    <path d='M52 226l26-30h204l26 30z' fill='#2A5753' />
                    <g fill='#2E2218'>
                        <circle cx='112' cy='211' r='4' />
                        <circle cx='180' cy='211' r='4' />
                        <circle cx='248' cy='211' r='4' />
                    </g>
                </svg>
            </button>
            <div className='lf-transport'>
                <button type='button' aria-label='Previous song' onClick={() => select(-1)}>
                    ◀◀
                </button>
                <button type='button' className='lf-listen' onClick={toggle}>
                    {playing ? 'Ⅱ pause' : enabled ? '▶ play' : '▶ listen'}
                </button>
                <button type='button' aria-label='Next song' onClick={() => select(1)}>
                    ▶▶
                </button>
            </div>
            <a
                className='lf-song'
                aria-live='polite'
                href={'https://open.spotify.com/track/' + track.spotify}
                target='_blank'
                rel='noreferrer'
            >
                {track.song} · {track.artist} ↗
            </a>
            <div ref={host} className='lf-player' />
            {failed && <span role='status'>Player unavailable. Open the song above.</span>}
        </>
    );
}

export default function Life() {
    const [cols, setCols] = useState(() => (window.innerWidth < 660 ? 2 : 3));
    // On phones the scroll indicator and closing mascot can wait for the first scroll.
    const [showPals, setShowPals] = useState(() => window.innerWidth > 760 || window.scrollY > 0);
    useEffect(() => {
        if (showPals) return;
        const show = () => setShowPals(true);
        window.addEventListener('scroll', show, { once: true, passive: true });
        window.addEventListener('resize', show, { once: true });
        return () => {
            window.removeEventListener('scroll', show);
            window.removeEventListener('resize', show);
        };
    }, [showPals]);
    const [expanded, setExpanded] = useState(false);
    const [overflowing, setOverflowing] = useState(true);
    const clipRef = useRef(null);
    const logRef = useRef(null);
    const [view, setView] = useState(null);
    const heroRef = useReveal();
    const [loadGallery, setLoadGallery] = useState(false);
    useEffect(() => {
        // Native lazy loading can still fetch the full roll on the first screen.
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setLoadGallery(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '260px 0px' }
        );
        observer.observe(clipRef.current);
        return () => observer.disconnect();
    }, []);

    useLayoutEffect(() => {
        const html = document.documentElement;
        const prevTitle = document.title;
        const meta = document.querySelector('meta[name="theme-color"]');
        const prevColor = meta?.content;
        html.classList.add('life-route');
        document.title = 'Outside the Screen | Chung Shing';
        if (meta) meta.content = '#e9ddc3';
        return () => {
            html.classList.remove('life-route');
            document.title = prevTitle;
            if (meta) meta.content = prevColor;
        };
    }, []);

    useEffect(() => {
        const el = logRef.current;
        if (!el) return;
        const ro = new ResizeObserver(([e]) => setCols(e.contentRect.width < 620 ? 2 : 3));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // Pinterest-style placement: each photo goes into the shortest column, in date order,
    // so the first row reads left to right and so on down the page.
    const columns = useMemo(() => {
        const out = Array.from({ length: cols }, () => ({ h: 0, items: [] }));
        SORTED.forEach((t, i) => {
            const c = out.reduce((a, b) => (b.h < a.h ? b : a));
            c.items.push([t, i]);
            c.h += heightOf(t);
        });
        return out;
    }, [cols]);

    useEffect(() => {
        const inner = logRef.current;
        const clip = clipRef.current;
        if (!inner || !clip || expanded) return;
        const check = () => setOverflowing(clip.scrollHeight > clip.clientHeight + 8);
        check();
        const ro = new ResizeObserver(check);
        ro.observe(inner);
        window.addEventListener('resize', check);
        return () => {
            ro.disconnect();
            window.removeEventListener('resize', check);
        };
    }, [expanded]);

    const [stamps, setStamps] = useState(() => {
        try {
            return countries.filter((code) => sessionStorage.getItem('postcard-' + code));
        } catch {
            return [];
        }
    });
    const [newStamp, setNewStamp] = useState(null);
    useEffect(() => {
        const code = view?.list[view.i].country;
        if (!code || stamps.includes(code)) return;
        setStamps((prev) => [...prev, code]);
        setNewStamp(code);
        try {
            sessionStorage.setItem('postcard-' + code, '1');
        } catch {
            /* Session storage is optional. */
        }
    }, [view, stamps]);
    useEffect(() => {
        if (!newStamp) return;
        const timer = setTimeout(() => setNewStamp(null), 1800);
        return () => clearTimeout(timer);
    }, [newStamp]);

    const open = (list, i) => setView({ list, i });
    const nav = useCallback((d) => {
        setNewStamp(null);
        setView((v) => (v ? { ...v, i: (v.i + d + v.list.length) % v.list.length } : v));
    }, []);
    const close = useCallback(() => {
        setNewStamp(null);
        setView(null);
    }, []);
    const rot = [-2, 1.5, -1, 2.5];

    return (
        <div className='life'>
            <main>
                <header className='lf-wrap lf-hero'>
                    <LifeIntro ref={heroRef} />
                    <Polaroids onOpen={open} />
                </header>

                <div className='lf-wrap lf-sec'>
                    <Reveal className='lf-head'>
                        <h2>postcards</h2>
                        <span className='lf-hand'>proof i touch grass</span>
                        <div className='lf-passport'>
                            <span className='lf-hand'>
                                {stamps.length === countries.length
                                    ? 'passport complete!'
                                    : 'open photos to collect stamps →'}
                            </span>
                            {countries.map((code) => (
                                <Stamp key={code} code={code} collected={stamps.includes(code)} />
                            ))}
                        </div>
                    </Reveal>
                    <div
                        ref={clipRef}
                        className={`lf-clip ${expanded ? '' : 'is-collapsed'} ${overflowing && !expanded ? 'is-clipped' : ''}`}
                        onFocus={(e) => {
                            if (expanded) return;
                            const clip = clipRef.current.getBoundingClientRect();
                            if (e.target.getBoundingClientRect().top > clip.bottom - 60)
                                setExpanded(true);
                        }}
                    >
                        <div ref={logRef} className='lf-log'>
                            {columns.map((col, ci) => (
                                <div key={ci} className='lf-col'>
                                    {col.items.map(([t, i]) => (
                                        <figure
                                            key={`${t.src}-${i}`}
                                            className='lf-pol'
                                            style={{ '--rot': `${rot[i % 4]}deg` }}
                                        >
                                            <span className='lf-meta'>
                                                {t.place} · {t.date}
                                            </span>
                                            {t.stamp && (
                                                <span className='lf-stampc'>
                                                    {t.stamp}
                                                    <br />
                                                    {t.date.slice(-4)}
                                                </span>
                                            )}
                                            <Photo
                                                item={t}
                                                load={loadGallery || expanded}
                                                index={i}
                                                onOpen={() => open(SORTED, i)}
                                            />
                                            <figcaption>{t.cap}</figcaption>
                                        </figure>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                    {overflowing && !expanded && (
                        <p className='lf-morewrap'>
                            <button
                                type='button'
                                className='lf-more'
                                onClick={() => setExpanded(true)}
                            >
                                more from the roll
                            </button>
                        </p>
                    )}
                </div>

                <div className='lf-wrap lf-sec'>
                    <Reveal className='lf-head'>
                        <h2>analog hours</h2>
                        <span className='lf-hand'>music and coffee</span>
                    </Reveal>
                    <Reveal className='lf-misc'>
                        <div className='lf-tapec'>
                            <Cassette />
                        </div>
                        <div className='lf-rcptc'>
                            <div className='lf-rcpt'>
                                <div>
                                    <b>{RECEIPT.cafe}</b>
                                    <span>{RECEIPT.table}</span>
                                </div>
                                <hr />
                                {RECEIPT.lines.map(([n, p]) => (
                                    <div key={n}>
                                        <span>{n}</span>
                                        <span>{p}</span>
                                    </div>
                                ))}
                                <hr />
                                <div>
                                    <b>TOTAL</b>
                                    <b>{RECEIPT.total}</b>
                                </div>
                                <details className='lf-receipt-note'>
                                    <summary>
                                        <span>unfold a little note ↓</span>
                                        <span>fold it back ↑</span>
                                    </summary>
                                    <div>
                                        <b>PAID</b>
                                        <span>{RECEIPT.note}</span>
                                    </div>
                                </details>
                            </div>
                        </div>
                    </Reveal>
                </div>

                <DesktopBattle />

                <div className='lf-foot'>
                    <Reveal>
                        <p className='lf-bye'>
                            that’s the tour.
                            {showPals && <PiixPal pal='capy' src={palScript('capy')} at={0.06} />}
                        </p>
                        <div className='lf-doodles'>
                            <svg
                                width='54'
                                height='54'
                                viewBox='0 0 56 56'
                                {...doodle}
                                aria-hidden='true'
                            >
                                <circle cx='28' cy='28' r='22' />
                                <path d='M28 18l9 7-3 11H22l-3-11z' />
                                <path d='M28 18v-6M37 25l9-3M34 36l5 8M22 36l-5 8M19 25l-9-3' />
                            </svg>
                            <span className='lf-hand'>
                                p.s. when the IDE closes — sports, gaming, and zero tabs open
                            </span>
                            <svg
                                width='64'
                                height='44'
                                viewBox='0 0 72 48'
                                {...doodle}
                                aria-hidden='true'
                            >
                                <path d='M14 8h44c8 0 12 14 12 24 0 5-4 7-8 4l-8-8H18l-8 8c-4 3-8 1-8-4 0-10 4-24 12-24z' />
                                <path d='M20 16v8M16 20h8' />
                                <circle cx='50' cy='17' r='2' />
                                <circle cx='57' cy='22' r='2' />
                            </svg>
                        </div>
                        <p className='lf-back'>
                            back to the <Link to={LINKS.portfolio}>night desk (portfolio)</Link> ·
                            say hi on{' '}
                            <a href={LINKS.linkedin} target='_blank' rel='noopener noreferrer'>
                                LinkedIn
                            </a>
                        </p>
                    </Reveal>
                </div>
            </main>

            <div id='lf-progress' className='lf-progress' aria-hidden='true' />
            {showPals && (
                <PiixPal
                    pal='scrolly'
                    src={palScript('scrolly')}
                    side='top'
                    color='#4F8F8B'
                    box='#lf-progress'
                />
            )}

            <SiteFooter motto='wander · eat · listen · repeat' fixed />

            <Lightbox newStamp={newStamp} view={view} onClose={close} onNav={nav} />
        </div>
    );
}
