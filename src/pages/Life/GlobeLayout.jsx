import { useState } from 'react';
import { DREAM_TRIPS } from './content.js';
import { VISITED_COUNTRIES } from './visitedCountries.js';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 2;
const continents = new Set(VISITED_COUNTRIES.map(({ continent }) => continent)).size;
const territoryCount = VISITED_COUNTRIES.filter((visit) => visit.territory).length;
const countryCount = VISITED_COUNTRIES.length - territoryCount;

function DreamTrips() {
    const [open, setOpen] = useState(false);
    return (
        <div className='lf-dreams'>
            <button
                type='button'
                className='lf-dream-toggle'
                aria-expanded={open}
                aria-controls='lf-dream-list'
                onClick={() => setOpen(!open)}
            >
                <span aria-hidden='true'>{open ? '▼' : '▶'}</span> My dream trips
            </button>
            <div id='lf-dream-list' hidden={!open}>
                <div className='lf-dream-groups'>
                    {DREAM_TRIPS.map(({ group, trips }) => (
                        <div key={group}>
                            <h3>{group}</h3>
                            <ul>
                                {trips.map((trip) => (
                                    <li key={trip}>{trip}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <p className='lf-dream-note'>P.S. More places to come, once I pick them.</p>
            </div>
        </div>
    );
}

// Without a canvas, the same responsive layout reserves space while the map loads.
export default function GlobeLayout({
    children,
    zoom,
    changeZoom,
    labels,
    onLabelsChange,
    stamps = VISITED_COUNTRIES,
    selected,
    current,
    setHovered,
    focusVisit,
}) {
    return (
        <div
            className='lf-globe-layout'
            data-placeholder={!children || undefined}
            inert={!children ? '' : undefined}
        >
            <div className='lf-globe-view'>
                {children ?? <div className='lf-globe-canvas' />}
                <div className='lf-globe-zoom' role='group' aria-label='Globe zoom'>
                    <button
                        type='button'
                        onClick={() => changeZoom(-0.25)}
                        disabled={zoom === MIN_ZOOM}
                        aria-label='Zoom out'
                    >
                        −
                    </button>
                    <button
                        type='button'
                        onClick={() => changeZoom(0.25)}
                        disabled={zoom === MAX_ZOOM}
                        aria-label='Zoom in'
                    >
                        +
                    </button>
                </div>
                <label className='lf-globe-labels'>
                    <input type='checkbox' checked={labels} onChange={onLabelsChange} />
                    Map labels
                </label>
            </div>
            <div className='lf-globe-details'>
                <p className='lf-globe-totals'>
                    <span>
                        <strong>{countryCount}</strong>{' '}
                        {countryCount === 1 ? 'country' : 'countries'}
                    </span>
                    {territoryCount > 0 && (
                        <span>
                            <strong>{territoryCount}</strong>{' '}
                            {territoryCount === 1 ? 'territory' : 'territories'}
                        </span>
                    )}
                    <span>
                        <strong>{continents}</strong>{' '}
                        {continents === 1 ? 'continent' : 'continents'}
                    </span>
                </p>
                <ul className='lf-globe-countries' aria-label='Home and travel destinations'>
                    {stamps.map((visit) => (
                        <li key={visit.id}>
                            <button
                                type='button'
                                aria-label={visit.name}
                                title={visit.name}
                                aria-pressed={selected === visit}
                                onMouseEnter={() => setHovered(visit)}
                                onMouseLeave={() => setHovered(null)}
                                onBlur={() => setHovered(null)}
                                onClick={() => focusVisit(visit)}
                            >
                                <img
                                    src={children ? visit.flag : undefined}
                                    alt=''
                                    width='48'
                                    height='36'
                                />
                            </button>
                        </li>
                    ))}
                </ul>
                <p className='lf-globe-visit' aria-live='polite'>
                    {current ? (
                        <>
                            <strong>{current.name}</strong>
                            <span>{current.visitLabel ?? current.dates.join(' · ')}</span>
                        </>
                    ) : (
                        <span>Drag the globe or pick a flag</span>
                    )}
                </p>
                <DreamTrips />
            </div>
        </div>
    );
}
