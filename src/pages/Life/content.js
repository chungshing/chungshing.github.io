// ─────────────────────────────────────────────────────────────
// All /life content lives here. Edit this file, nothing else.
//
// PHOTOS: put images in the portfolio-assets repo under  life/
// ─────────────────────────────────────────────────────────────

// The three polaroids next to the intro.
export const HERO = [
    {
        src: 'hero-me.webp',
        cap: 'locked in',
        alt: 'Chung Shing standing in front of rows of decorated sake barrels in Japan.',
        ratio: '4/5',
        crop: '4/5',
    },
    {
        src: 'hero-highview.webp',
        cap: 'enoshima after hours',
        alt: 'Lights tracing the Enoshima coastline at dusk.',
        ratio: '4/5',
        crop: '4/5',
    },
    {
        src: 'hero-pizza.webp',
        cap: 'carb loading',
        alt: 'A freshly baked pizza on the table.',
        ratio: '1/1',
        crop: '1/1',
    },
];

// Each collection uses its first photo as the cover and slideshow opener.
export const COLLECTIONS = [
    {
        id: 'codex-meetup',
        title: 'Codex Community meetup',
        category: 'Events',
        month: '2026-12',
        date: 'Dec 2026',
        photos: [
            {
                src: '2026-12-singapore-codex-meetup.webp',
                place: 'Singapore',
                country: 'SG',
                cap: 'My first Codex Community meetup',
                alt: 'Attendees in a lecture theatre watching a speaker present slides about early Codex meetups.',
                crop: '3/2',
            },
        ],
    },
    {
        id: 'singapore-reunion',
        title: '2021 flashbacks',
        category: 'Events',
        month: '2026-08',
        date: 'Aug 2026',
        photos: [
            {
                src: '2026-08-singapore-suits.webp',
                place: 'Singapore',
                country: 'SG',
                cap: '2021 flashbacks',
            },
        ],
    },
    {
        id: 'japan-may-2026',
        title: 'Japan in May',
        category: 'Travel',
        month: '2026-05',
        date: 'May 2026',
        photos: [
            {
                src: '2026-05-shiinamachi-porsche.webp',
                place: 'Tokyo',
                country: 'JP',
                cap: 'uonami fish bar, blue hour',
            },
            {
                src: '2026-05-hiroshima-torii.webp',
                place: 'Hiroshima',
                country: 'JP',
                cap: 'gate in the ocean, no big deal',
                ratio: '9/16',
            },
            {
                src: '2026-05-enoshima-sunset.webp',
                place: 'Enoshima',
                country: 'JP',
                cap: 'golden hour melt',
            },
            {
                src: '2026-05-omurice-burger.webp',
                place: 'Japan',
                country: 'JP',
                cap: 'perfectly balanced yin and yang',
            },
        ],
    },
    {
        id: 'japan-april-2025',
        title: 'Spring in Japan',
        category: 'Travel',
        month: '2025-04',
        date: 'Apr 2025',
        photos: [
            {
                src: '2025-04-himeji-castle.webp',
                place: 'Himeji',
                country: 'JP',
                cap: 'sakura season peak',
            },
            {
                src: '2025-04-kyoto-fushimi-inari.webp',
                place: 'Kyoto',
                country: 'JP',
                cap: '10,000 gates, zero cardio left',
            },
            {
                src: '2025-04-kyoto-kiyomizudera.webp',
                place: 'Kyoto',
                country: 'JP',
                cap: 'main character sky',
            },
        ],
    },
    {
        id: 'langkawi-2022',
        title: 'Langkawi',
        category: 'Travel',
        month: '2022-08',
        date: 'Aug 2022',
        photos: [
            {
                src: '2022-08-langkawi-skybridge.webp',
                place: 'Langkawi',
                country: 'MY',
                cap: 'paid for the view, got clouds',
                ratio: '9/16',
            },
        ],
    },
];

export const DREAM_TRIPS = [
    { group: 'Europe', trips: ['Spain', 'Italy', 'Portugal', 'London, UK'] },
    { group: 'USA', trips: ['New York City', 'San Francisco', 'Texas'] },
    { group: 'Events', trips: ['2030 World Cup'] },
];

// Cassette label: keep each line under ~28 characters.
export const TRACKS = [
    { song: 'Show Me How', artist: 'Men I Trust', spotify: '01TyFEZu6mHbffsVfxgrFn' },
    { song: 'K.', artist: 'Cigarettes After Sex', spotify: '7LX4aXtvImhdgUHQBlo8Kp' },
    { song: 'No Surprises', artist: 'Radiohead', spotify: '10nyNJ6zNy2YVYLrcwLccB' },
];

// Café receipt.
export const RECEIPT = {
    cafe: 'KISSA CAFÉ',
    table: 'WINDOW SEAT',
    lines: [
        ['iced house latte', '1'],
        ['tiramisu', '1'],
        ['going back to 505', 'free'],
    ],
    total: 'on the house',
    note: 'I saved you the window seat. Thanks for staying a little longer. — C.S',
};

export const LINKS = {
    portfolio: '/',
    linkedin: 'https://www.linkedin.com/in/chungshinglai',
};
