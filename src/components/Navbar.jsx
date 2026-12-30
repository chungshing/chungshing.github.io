import { useEffect, useRef, useState } from 'react';
import { Link } from '../lib/router.jsx';
import ActiveMarker from './ActiveMarker.jsx';
import './Navbar.css';

export const ACTIVE_SECTION_TOP = 140;

const LINKS = [
    { id: 'about', label: 'About Me', short: 'About' },
    { id: 'experience', label: 'Journey' },
    { id: 'projects', label: 'Side Projects', short: 'Projects' },
    { id: 'skills', label: 'Toolbox', phone: 'Tools' },
    { id: 'contact', label: "Let's Connect", short: 'Connect' },
];

export default function Navbar({ scrollRef }) {
    const [active, setActive] = useState('about');
    const turn = useRef(null);

    useEffect(() => {
        const root = scrollRef?.current;
        if (!root) return;
        const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
        if (!sections.length) return;

        const onScroll = () => {
            const rootScrolls = root.scrollHeight > root.clientHeight + 4;
            const atBottom = rootScrolls
                ? root.scrollHeight - root.scrollTop - root.clientHeight < 4
                : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

            if (atBottom) {
                setActive(sections[sections.length - 1].id);
                return;
            }
            let current = sections[0].id;
            for (const sec of sections) {
                const top = sec.getBoundingClientRect().top;
                if (top <= ACTIVE_SECTION_TOP) current = sec.id;
            }
            setActive(current);
        };

        if (window.scrollY || root.scrollTop) onScroll();
        root.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        return () => {
            turn.current?.skipTransition();
            root.removeEventListener('scroll', onScroll);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [scrollRef]);

    const goTo = (id, moveFocus) => {
        const target = document.getElementById(id);
        const page = scrollRef.current;
        if (!target || !page) return;

        if (turn.current) {
            turn.current.skipTransition();
            turn.current = null;
            page.style.viewTransitionName = '';
        }
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const mobile = window.matchMedia('(max-width: 900px)').matches;
        const jump = (behavior) => {
            if (moveFocus) target.querySelector('h2')?.focus({ preventScroll: true });
            target.scrollIntoView({ behavior, block: 'start' });
        };
        if (reduced || mobile || !document.startViewTransition || active === id) {
            jump(reduced ? 'instant' : 'auto');
            return;
        }

        const index = (key) => LINKS.findIndex((link) => link.id === key);
        page.style.viewTransitionName = index(id) > index(active) ? 'page-next' : 'page-back';
        const transition = document.startViewTransition(() => {
            // Skipping a transition still runs its pending update callback.
            if (turn.current === transition) jump('instant');
        });
        turn.current = transition;
        transition.finished.finally(() => {
            if (turn.current !== transition) return;
            page.style.viewTransitionName = '';
            turn.current = null;
        });
    };

    return (
        <nav className='navbar' aria-label='Main navigation'>
            {LINKS.map((l) => (
                <button
                    key={l.id}
                    type='button'
                    aria-current={active === l.id ? 'location' : undefined}
                    onClick={(event) => goTo(l.id, event.detail === 0)}
                    className={`mono navbar-link ${active === l.id ? 'is-active' : ''}`}
                >
                    <span className={l.short ? 'nav-wide' : l.phone ? 'nav-full' : undefined}>
                        {l.label}
                    </span>
                    {l.short && <span className='nav-short'>{l.short}</span>}
                    {l.phone && <span className='nav-phone'>{l.phone}</span>}
                </button>
            ))}
            <Link to='/life' className='mono navbar-link navbar-link--out'>
                <span className='nav-wide'>Outside the Screen →</span>
                <span className='nav-short'>Life ↗</span>
                <span className='nav-life-note' aria-hidden='true'>
                    when the laptop closes...
                </span>
            </Link>
            <ActiveMarker className='navbar-bookmark' active={active} />
        </nav>
    );
}
