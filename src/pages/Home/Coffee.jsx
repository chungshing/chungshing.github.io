import { useState } from 'react';
import ring from './coffee-ring.svg';

const notes = ['', 'just a sip…', 'one more?', 'another cup?', 'fresh brew!'];

const seasonalFoam = {
    spring: 'M0 46V-15 M0 17C-29 13-43-1-42-23C-17-23-4-9 0 17 M0 4C2-25 19-41 42-42C43-15 24 2 0 4',
    summer: 'M23 0a23 23 0 1 1-46 0 23 23 0 0 1 46 0 M0-37v-11 M26-26l8-8 M37 0h11 M26 26l8 8 M0 37v11 M-26 26l-8 8 M-37 0h-11 M-26-26l-8-8',
    winter: 'M0-45v90 M-39-22.5l78 45 M-39 22.5l78-45 M-10-35L0-25l10-10 M-10 35L0 25l10 10 M-35-9l13-4-3-13 M35 9l-13 4 3 13 M-35 9l13 4-3 13 M35-9l-13-4 3-13',
};

export default function Coffee({ season }) {
    const [clicks, setClicks] = useState(0);
    const sips = clicks % 4;
    return (
        <button
            type='button'
            className='coffee'
            aria-label={sips === 3 ? 'Refill coffee' : `Take a sip of coffee, ${3 - sips} left`}
            onClick={() => setClicks((count) => count + 1)}
        >
            <svg aria-hidden='true' viewBox='-150 -150 300 300'>
                <defs>
                    <linearGradient id='clay' x2='.75' y2='1'>
                        <stop stop-color='#e8cfaa' />
                        <stop offset='.45' stop-color='#b39a77' />
                        <stop offset='1' stop-color='#635042' />
                    </linearGradient>
                    <radialGradient id='plate'>
                        <stop offset='.55' stop-color='#403022' />
                        <stop offset='.76' stop-color='#847059' />
                        <stop offset='.94' stop-color='#baa587' />
                        <stop offset='1' stop-color='#897157' />
                    </radialGradient>
                    <radialGradient id='espresso' cx='.57' cy='.58' r='.58'>
                        <stop stop-color='#be7c42' />
                        <stop offset='.7' stop-color='#a85e29' />
                        <stop offset='.87' stop-color='#783710' />
                        <stop offset='.94' stop-color='#b06e31' />
                        <stop offset='1' stop-color='#42220e' />
                    </radialGradient>
                    <filter id='shadow' x='-50%' y='-50%' width='200%' height='200%'>
                        <feGaussianBlur stdDeviation='8' />
                    </filter>
                    <path
                        id='leaf'
                        d='M0 42Q-55 25 -52 -10Q-49 15 -6 29Q-48 8 -44 -21Q-39 3 -5 16Q-40 -5 -33 -27Q-30 -7 -3 3Q-26 -13 -23 -27Q-14 -10 0 -8'
                        fill='#efd6ab'
                    />
                </defs>
                <circle r='125' fill='#27160c' cy='5' />
                <circle r='123' fill='url(#plate)' stroke='url(#clay)' strokeWidth='5' />
                <circle r='112' stroke='#503019' strokeWidth='1.5' fill='none' opacity='.65' />
                <circle r='84' cx='13' cy='17' fill='#1f1009' filter='url(#shadow)' />
                <g transform='rotate(38)'>
                    <path
                        d='M72 -16 C145 -35 145 35 72 16'
                        fill='none'
                        stroke='#493324'
                        strokeWidth='18'
                        transform='translate(3 5)'
                    />
                    <path
                        d='M72 -16 C145 -35 145 35 72 16'
                        fill='none'
                        stroke='url(#clay)'
                        strokeWidth='16'
                    />
                    <circle r='85' fill='url(#clay)' stroke='#907353' />
                    <circle r='80' fill='url(#clay)' stroke='#e2c7a0' strokeWidth='3' />
                    <circle r='74' fill='#54321c' opacity='.35' />
                    <circle r='63' fill='#cfb897' />
                    <g
                        className='coffee-level'
                        style={{ transform: `scale(${[1, 0.85, 0.65, 0][sips]})` }}
                    >
                        <circle r='78' fill='url(#espresso)' />
                        <circle
                            r='68'
                            fill='none'
                            stroke='#e1ad68'
                            strokeWidth='2'
                            strokeDasharray='110 20 30 2 80 40'
                            opacity='.5'
                        />
                        {seasonalFoam[season] ? (
                            <path
                                className='coffee-seasonal-foam'
                                transform='rotate(-38)'
                                d={seasonalFoam[season]}
                                fill='none'
                                stroke='#efd6ab'
                                strokeWidth='5.5'
                                strokeLinecap='round'
                                strokeLinejoin='round'
                            />
                        ) : (
                            <g transform='rotate(-60)'>
                                <use href='#leaf' />
                                <use href='#leaf' transform='scale(-1 1)' />
                                <path
                                    fill='#f2dcb7'
                                    d='M0 -4 C-40 -40 -11 -48 0 -33 C14 -49 39 -35 0 -4 L3 34 L0 57 L-2 36 Z'
                                />
                            </g>
                        )}
                    </g>
                </g>
            </svg>

            {clicks >= 3 && <img className='coffee-ring' src={ring} alt='' />}
            {sips !== 3 && (
                <svg aria-hidden='true' className='steam' viewBox='0 0 100 100'>
                    <path d='M43 96 C62 71 17 64 44 34 Q56 18 43 3' />
                    <path d='M58 98 C75 76 43 60 61 41 Q83 21 65 7' />
                </svg>
            )}
            <span key={clicks} className='coffee-note' role='status'>
                {notes[clicks && !sips ? 4 : sips]}
            </span>
        </button>
    );
}
