import React from 'react';
import CoderCard from '../../components/CoderCard.jsx';
import HeroCard from '../../components/HeroCard.jsx';

export default function HomeShell({
    catReady,
    light,
    table,
    children,
    footer,
    onWheel,
    navigation,
}) {
    return (
        <div className='page cafe' data-light={light} onWheel={onWheel}>
            {navigation && (
                <a className='skip-notebook' href='#notebook'>
                    Skip to notebook
                </a>
            )}
            <div className='layout'>
                <aside className='nav-col' aria-label='Page sections'>
                    {navigation}
                </aside>
                <div className='hero-wrap'>
                    <aside className='hero-col' aria-label='About me'>
                        <HeroCard ready={catReady} light={light} />
                        <CoderCard />
                    </aside>
                    <span className='profile-scroll-cue mono' aria-hidden='true'>
                        ↓ scroll
                    </span>
                </div>
                {children ?? (
                    <React.Fragment>
                        <div className='spine' />
                        <div className='content-wrap' />
                    </React.Fragment>
                )}
            </div>
            <div className='cafe-table'>{table}</div>
            {footer}
        </div>
    );
}
