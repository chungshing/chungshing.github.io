import React from 'react';

export const doodle = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
};

const LifeIntro = React.memo(function LifeIntro() {
    return (
        <div>
            <span className='lf-hand lf-note'>
                oh, you found this page
                <span className='lf-mark' aria-hidden='true'>
                    &nbsp;⋆｡˚
                </span>
            </span>
            <h1>
                outside
                <br />
                the <i>screen</i>
            </h1>
            <p>
                A little corner for the places I’ve been, things I’ve enjoyed and moments worth
                keeping. Some travel memories, a bit of music, good coffee and whatever else finds
                its way here.
            </p>
            <p className='lf-daynote'>
                <svg width='38' height='38' viewBox='0 0 40 40' {...doodle} aria-hidden='true'>
                    <circle cx='20' cy='20' r='7' />
                    <path d='M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M31.3 8.7l-3.5 3.5M12.2 27.8l-3.5 3.5' />
                </svg>
                <span className='lf-hand'>pull up a chair.</span>
            </p>
        </div>
    );
});

function revealFocusedControl(event) {
    const control = event.target;
    if (!control.matches(':focus-visible') || control.closest('dialog')) return;
    const footer = event.currentTarget.parentElement.querySelector('.site-footer--fixed');
    if (
        footer &&
        getComputedStyle(footer).position === 'fixed' &&
        control.getBoundingClientRect().bottom > footer.getBoundingClientRect().top
    ) {
        control.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
}

// Render the same intro at build time, before the route bundle is ready.
export function LifeShell({ homeLink, photos, children, footer }) {
    return (
        <div className='life'>
            <main onFocus={revealFocusedControl}>
                <div className='lf-wrap lf-home mono'>{homeLink}</div>
                <header className='lf-wrap lf-hero'>
                    <LifeIntro />
                    {photos ?? <div className='lf-stack' aria-hidden='true' />}
                </header>
                {children}
            </main>
            {footer}
        </div>
    );
}
