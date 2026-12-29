import React from 'react';
import { Pin } from 'lucide-react';
import { coderSizes, coderSrcSet } from '../data/images.js';

const INTERESTS = [
    '→ following sports',
    '→ checking out tech meetups',
    '→ planning my next trip',
    '→ taking photos along the way',
];

export default React.memo(function CoderCard() {
    return (
        <div className='coder-card'>
            <span className='coder-card-pin' aria-hidden='true'>
                <Pin size={16} strokeWidth={2} fill='currentColor' />
            </span>

            <img
                src='/coder.webp'
                srcSet={coderSrcSet}
                sizes={coderSizes}
                fetchpriority='high'
                alt='Illustration of a developer coding at a desk'
                className='coder-card-img'
                decoding='async'
            />

            <p className='coder-card-label mono'>interests</p>

            <ul className='coder-card-list' aria-label='Interests'>
                {INTERESTS.map((line) => (
                    <li key={line} className='mono'>
                        {line}
                    </li>
                ))}
            </ul>
        </div>
    );
});
