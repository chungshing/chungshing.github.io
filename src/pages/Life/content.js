// ─────────────────────────────────────────────────────────────
// All /life content lives here. Edit this file, nothing else.
//
// PHOTOS: put images in the portfolio-assets repo under  life/
// ─────────────────────────────────────────────────────────────

// The three polaroids next to the intro.
export const HERO = [
    { src: 'hero-me.webp', cap: 'locked in', ratio: '4/5', crop: '4/5' },
    { src: 'hero-highview.webp', cap: 'enoshima after hours', ratio: '4/5', crop: '4/5' },
    { src: 'hero-pizza.webp', cap: 'carb loading', ratio: '1/1', crop: '1/1' },
];

// Postcards + camera roll, newest first. To add a photo, copy one line.
//   src    image path (see above)
//   country  two-letter passport code
//   place  short place name           date  e.g. 'Mar 2026'
//   cap    handwritten caption
//   stamp  optional: 'JP' turns it into a stamped postcard
//   ratio  optional: placeholder shape before the photo loads (default '3/4', i.e. phone portrait)
//   crop   optional: force a shape, e.g. '1/1' or '3/2' (otherwise the photo keeps its own shape)
//   alt    optional: screen-reader description (defaults to the caption)
export const TRIPS = [
    // December 2026
    {
        src: '2026-12-singapore-codex-meetup.webp',
        place: 'Singapore',
        country: 'SG',
        date: 'Dec 2026',
        cap: 'My first Codex Community meetup',
        alt: 'Attendees in a lecture theatre watching a speaker present slides about early Codex meetups.',
        crop: '3/2',
    },

    // August 2026
    {
        src: '2026-08-singapore-suits.webp',
        place: 'Singapore',
        country: 'SG',
        date: 'Aug 2026',
        cap: '2021 flashbacks',
    },

    // May 2026
    {
        src: '2026-05-shiinamachi-porsche.webp',
        place: 'Tokyo',
        country: 'JP',
        date: 'May 2026',
        cap: 'uonami fish bar, blue hour',
        stamp: 'JP',
    },
    {
        src: '2026-05-hiroshima-torii.webp',
        place: 'Hiroshima',
        country: 'JP',
        date: 'May 2026',
        cap: 'gate in the ocean, no big deal',
        ratio: '9/16',
    },
    {
        src: '2026-05-enoshima-sunset.webp',
        place: 'Enoshima',
        country: 'JP',
        date: 'May 2026',
        cap: 'golden hour melt',
    },
    {
        src: '2026-05-omurice-burger.webp',
        place: 'Japan',
        country: 'JP',
        date: 'May 2026',
        cap: 'perfectly balanced yin and yang',
    },

    // April 2025
    {
        src: '2025-04-himeji-castle.webp',
        place: 'Himeji',
        country: 'JP',
        date: 'Apr 2025',
        cap: 'sakura season peak',
    },
    {
        src: '2025-04-kyoto-fushimi-inari.webp',
        place: 'Kyoto',
        country: 'JP',
        date: 'Apr 2025',
        cap: '10,000 gates, zero cardio left',
    },
    {
        src: '2025-04-kyoto-kiyomizudera.webp',
        place: 'Kyoto',
        country: 'JP',
        date: 'Apr 2025',
        cap: 'main character sky',
        stamp: 'JP',
    },

    // August 2022
    {
        src: '2022-08-langkawi-skybridge.webp',
        place: 'Langkawi',
        country: 'MY',
        date: 'Aug 2022',
        cap: 'paid for the view, got clouds',
        stamp: 'MY',
        ratio: '9/16',
    },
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
