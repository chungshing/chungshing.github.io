import React from 'react';
import CoderCard from '../../components/CoderCard.jsx';
import HeroCard from '../../components/HeroCard.jsx';

export default function HomeShell({ catReady, light, table, children, footer }) {
    return (
        <div className='page cafe' data-light={light}>
            <div className='cafe-table'>{table}</div>
            <div className='layout'>
                <aside className='hero-col' aria-label='About me'>
                    <HeroCard ready={catReady} light={light} />
                    <CoderCard />
                </aside>
                {children ?? (
                    <React.Fragment>
                        <div className='spine' />
                        <div className='content-wrap' />
                        <div className='nav-col' aria-hidden='true' />
                    </React.Fragment>
                )}
            </div>
            {footer}
        </div>
    );
}
