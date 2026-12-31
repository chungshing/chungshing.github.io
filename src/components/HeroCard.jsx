import { ArrowRight, Github, Linkedin } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { LINKEDIN } from '../data/site.js';

const PHRASES = {
    day: ['coffee brewing...', 'turning coffee into code...'],
    dusk: ['one last commit...', 'coffee cooling...'],
    night: ['late night debugging...', 'wrapping up for tonight...'],
};

function useTypewriter(phrases, speed = 55, pause = 1400) {
    const [text, setText] = useState('');
    const [i, setI] = useState(0);
    const [deleting, setDeleting] = useState(false);
    const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    useEffect(() => {
        if (reduced) {
            setText(phrases[0]);
            return;
        }
        const current = phrases[i];
        if (i === phrases.length - 1 && text === current) return;
        let timeout;
        if (!deleting && text === current) {
            timeout = setTimeout(() => setDeleting(true), pause);
        } else if (deleting && text === '') {
            setDeleting(false);
            setI((n) => n + 1);
        } else {
            timeout = setTimeout(
                () => setText(current.slice(0, deleting ? text.length - 1 : text.length + 1)),
                deleting ? speed / 2 : speed
            );
        }
        return () => clearTimeout(timeout);
    }, [text, deleting, i, phrases, speed, pause, reduced]);

    return text;
}

const LINKS = [
    {
        icon: Linkedin,
        label: 'linkedin',
        href: LINKEDIN,
    },
    { icon: Github, label: 'github', href: 'https://github.com/chungshing' },
];

const reactions = [
    <>
        prrr…{' '}
        <span className='mono' aria-hidden='true'>
            (=^·^=)
        </span>
    </>,
    <>
        you found my spot <span aria-hidden='true'>♡</span>
    </>,
    'five more minutes…',
];
function HeroStatus({ reaction, light }) {
    const typed = useTypewriter(PHRASES[light] ?? PHRASES.day);
    if (reaction)
        return (
            <p className='hero-status pet-note' role='status'>
                {reaction}
            </p>
        );
    return <p className='hero-status mono'>{typed}</p>;
}

export default function HeroCard({ ready, light }) {
    const [reaction, setReaction] = React.useState('');
    useEffect(() => {
        if (!ready) return;
        const cat = document.getElementById('desk-cat');
        let timer;
        let count = 0;
        function pet() {
            setReaction(reactions[count++ % reactions.length]);
            clearTimeout(timer);
            timer = setTimeout(() => setReaction(''), 2400);
        }
        cat.addEventListener('piix:poke', pet);
        return () => {
            cat.removeEventListener('piix:poke', pet);
            clearTimeout(timer);
        };
    }, [ready]);

    return (
        <div className='hero-card'>
            {ready && (
                <>
                    <button
                        type='button'
                        className='pet-button'
                        onClick={() => {
                            const cat = document.getElementById('desk-cat');
                            cat.poke();
                            // Piixpal only emits this event for pointer input.
                            cat.dispatchEvent(new CustomEvent('piix:poke'));
                        }}
                    >
                        Pet the cat
                    </button>
                    <piix-pal id='desk-cat' pal='kitty' edge='box' at='0.85' />
                </>
            )}
            <p className='eyebrow'>based in Singapore</p>
            <h1 className='hero-name'>Chung Shing</h1>
            <p className='hero-role mono'>Software Engineer</p>
            <p className='hero-tagline'>
                Building things,
                <br />
                chasing interests,
                <br />
                <span>enjoying the ride.</span>
                <span aria-hidden='true'>˚✧</span>
            </p>
            <HeroStatus key={light} reaction={reaction} light={light} />
            <div className='hero-links'>
                {LINKS.map(({ icon: Icon, label, href }) => (
                    <a
                        key={label}
                        className='hero-link-row'
                        href={href}
                        target='_blank'
                        rel='noreferrer'
                    >
                        <Icon size={15} strokeWidth={1.75} />
                        <span className='mono'>{label}</span>
                        <ArrowRight size={13} strokeWidth={1.75} className='hero-link-arrow' />
                    </a>
                ))}
            </div>
        </div>
    );
}
