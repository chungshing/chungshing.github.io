import { advance, newMatch, finisher } from './battle.js';
import { useEffect, useRef, useState } from 'react';
const tones = {
    resurrection: 'ultimate',
    'lightning-strike': 'bolt',
    'earth-stomp': 'earth',
    'hammer-smash': 'earth',
    fireball: 'fire',
    'flame-shot': 'fire',
    'blizzard-vortex': 'ice',
    'frost-shot': 'ice',
    'dark-explosion': 'shadow',
    'scythe-reap': 'shadow',
    'mana-burst': 'arcane',
    smite: 'holy',
};
function battleTitle(state) {
    if (state.move === 'resurrection') return 'Resurrection';
    if (state.move === 'spawn' || state.move === 'death') return state.weapon + ' vs elementalist';
    if (state.time >= state.finishAt) return finisher(state)[0];
    if (state.perfect && state.time >= state.hit) return 'Perfect Parry';
    if (state.reaction) return state.reaction;
    return state.move.replaceAll('-', ' ');
}
function displayState(state) {
    const ended = state.move === 'death';
    const critical = state.critical && state.time >= state.hit && state.time < state.hit + 0.7;
    function status(i) {
        if (ended) return '';
        if (i === 1 && state.manaShield && state.time < state.hit + 0.72) return 'mana shield';
        if (i === 0 && state.berserk && state.time < state.hit) return 'berserk';
        return state.notices[i] || state.status[i]?.name || '';
    }
    return {
        label: ended ? 'KO' : critical ? 'CRIT' : 'VS',
        caption: battleTitle(state),
        streak: state.champion === 0 ? -state.streak : state.streak,
        tone: ended
            ? ''
            : state.ultimate || state.time >= state.finishAt
              ? 'ultimate'
              : tones[state.move] || '',
        left: status(0),
        right: status(1),
        winner: ended ? (state.hp[0] ? 'Fighter wins' : 'Elementalist wins') : '',
    };
}

export default function PixelBattle() {
    const canvas = useRef(null);
    const [paused, setPaused] = useState(false);
    const clock = useRef(null);
    const [display, setDisplay] = useState({ label: 'VS', streak: 0, left: '', right: '' });
    const { label, caption, tone, left, right, streak, winner } = display;
    useEffect(() => {
        if (window.location.hash === '#pixel-battle')
            canvas.current.scrollIntoView({ block: 'center' });
    }, []);
    useEffect(() => {
        if (paused) return;
        const el = canvas.current;
        const ctx = el.getContext('2d');
        const state = (clock.current ??= newMatch());
        ctx.setTransform(1, 0, 0, 1, 0, 14);
        let active = false;
        let lastDisplay = {};
        let interval;
        function stop() {
            active = false;
            clearInterval(interval);
            interval = undefined;
        }
        const observer = new IntersectionObserver(async ([entry]) => {
            if (!entry.isIntersecting) {
                stop();
                return;
            }
            if (active) return;
            active = true;
            const { paint } = await import('./battleRenderer.js');
            if (!active || interval !== undefined) return;
            interval = setInterval(() => {
                if (document.hidden) return;
                advance(state);
                paint(ctx, state);
                const next = displayState(state);
                if (Object.keys(next).some((key) => lastDisplay[key] !== next[key])) {
                    lastDisplay = next;
                    setDisplay(next);
                }
            }, 1000 / 24);
        });
        observer.observe(el);
        return () => {
            observer.disconnect();
            stop();
        };
    }, [paused]);
    return (
        <div id='pixel-battle' className='lf-battle'>
            {streak !== 0 && (
                <span
                    className='lf-streak'
                    data-side={streak < 0 ? 'fighter' : 'mage'}
                    aria-hidden='true'
                >
                    <svg width='16' height='12' viewBox='0 0 16 12' fill='currentColor'>
                        <path d='M0 1h2v2h2v2h2V3h1V0h2v3h1v2h2V3h2V1h2v5h-1v3H1V6H0zM1 10h14v2H1z' />
                    </svg>
                    {Math.abs(streak)}
                </span>
            )}
            <span aria-hidden='true' className='lf-duel-caption' data-tone={tone}>
                {caption}
            </span>
            <span className='lf-arena' aria-hidden='true'>
                <canvas width='112' height='54' ref={canvas} />
                <span className='lf-duel-label' data-label={label}>
                    {label}
                </span>
                {winner && <span className='lf-duel-winner'>{winner}</span>}
            </span>
            <span aria-hidden='true' className='lf-duel-effects'>
                {[left, right].map((status, i) => (
                    <span key={i} data-effect={status.split(' ')[0]}>
                        {status}
                    </span>
                ))}
            </span>
            <button
                type='button'
                className='lf-duel-toggle'
                aria-label={paused ? 'Resume pixel battle' : 'Pause pixel battle'}
                onClick={() => setPaused(!paused)}
            >
                <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>
        </div>
    );
}
