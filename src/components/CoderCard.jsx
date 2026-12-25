import React from 'react';
import { Pin } from 'lucide-react';

const INTERESTS = [
    '→ experimenting with AI agents & automation',
    '→ building things people can actually use',
    '→ gaming & following sports',
    '→ travelling & taking photos',
];

export default React.memo(function CoderCard() {
    return (
        <div className='coder-card'>
            <span className='coder-card-pin' aria-hidden='true'>
                <Pin size={16} strokeWidth={2} fill='currentColor' />
            </span>

            <img
                src='/coder.webp'
                fetchpriority='high'
                alt='Illustration of a developer coding at a desk'
                className='coder-card-img'
                decoding='sync'
            />

            <p className='coder-card-label mono'>interests</p>

            <ul className='coder-card-list' tabIndex={0} aria-label='Interests'>
                {INTERESTS.map((line) => (
                    <li key={line} className='mono'>
                        {line}
                    </li>
                ))}
            </ul>
        </div>
    );
});
