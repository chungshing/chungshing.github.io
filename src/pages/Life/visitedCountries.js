import china from 'flag-icons/flags/4x3/cn.svg';
import hongKong from 'flag-icons/flags/4x3/hk.svg';
import india from 'flag-icons/flags/4x3/in.svg';
import japan from 'flag-icons/flags/4x3/jp.svg';
import malaysia from 'flag-icons/flags/4x3/my.svg';
import singapore from 'flag-icons/flags/4x3/sg.svg';

// Use the three-digit ISO country code and [longitude, latitude] for the map pin.
export const VISITED_COUNTRIES = [
    {
        id: '392',
        name: 'Japan',
        flag: japan,
        continent: 'Asia',
        dates: ['2025', '2026'],
        coordinates: [138, 36],
    },
    {
        id: '458',
        name: 'Malaysia',
        flag: malaysia,
        continent: 'Asia',
        visitLabel: 'Every year',
        coordinates: [101.7, 4.4],
    },
    {
        id: '702',
        name: 'Singapore',
        flag: singapore,
        continent: 'Asia',
        visitLabel: 'Home',
        coordinates: [103.8, 1.35],
    },
    {
        id: '356',
        name: 'India',
        flag: india,
        continent: 'Asia',
        dates: ['Feb 2027'],
        coordinates: [79, 22],
    },
    {
        id: '344',
        name: 'Hong Kong',
        flag: hongKong,
        territory: true,
        continent: 'Asia',
        visitLabel: 'As a kid',
        coordinates: [114.17, 22.32],
    },
    {
        id: '156',
        name: 'China',
        flag: china,
        continent: 'Asia',
        visitLabel: 'As a kid',
        coordinates: [104, 35],
    },
];
