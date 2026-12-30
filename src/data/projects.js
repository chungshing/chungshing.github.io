import { ASSETS } from './site.js';

export const PROJECTS = [
    {
        title: 'F1 Race Intelligence Dashboard',
        description:
            'Watching F1 got me curious about what goes into a race strategy. So I built a dashboard to replay sessions, compare drivers and chat with an AI analyst about the data.',
        note: 'A little something for race weekends.',
        stack: ['Spring Boot', 'Next.js', 'PostgreSQL'],
        links: [
            {
                type: 'demo',
                label: 'Live Demo',
                url: 'https://f1-race-intelligence-dashboard.vercel.app',
            },
            {
                type: 'github',
                label: 'GitHub',
                url: 'https://github.com/chungshing/f1-race-intelligence-dashboard',
            },
        ],
    },
    {
        title: 'Golf Swing AI Analysis',
        description:
            'Could you get feedback on your golf swing just by recording it? I got to explore that with an industry partner at SIT, breaking down swing videos frame by frame.',
        note: 'The code’s under NDA, but I can show you the demo.',
        stack: ['Python', 'TensorFlow', 'MediaPipe'],
        links: [
            {
                type: 'video',
                label: 'Watch Video',
                url: `${ASSETS}/video/golf.mp4`,
            },
        ],
    },
    {
        title: 'Hospitality Booking Platform',
        description:
            'I wanted to know what happens between picking a room and getting a booking confirmation. So I built a little booking site to try it out.',
        note: 'One booking, two kinds of databases.',
        stack: ['Node.js', 'MySQL', 'MongoDB'],
        links: [
            {
                type: 'screenshots',
                label: 'View Screenshots',
                images: [
                    {
                        url: `${ASSETS}/image/archDiagram.png`,
                        alt: 'System architecture diagram for the Hospitality Booking Platform',
                    },
                    {
                        url: `${ASSETS}/image/webpage1.png`,
                        alt: 'Hostel landing page screenshot',
                    },
                    {
                        url: `${ASSETS}/image/webpage2.png`,
                        alt: 'Hostel listing page screenshot',
                    },
                    {
                        url: `${ASSETS}/image/webpage3.png`,
                        alt: 'Hostel detail page screenshot',
                    },
                    {
                        url: `${ASSETS}/image/webpage4.png`,
                        alt: 'Hostel detail page screenshot, scrolled down',
                    },
                    {
                        url: `${ASSETS}/image/webpage5.png`,
                        alt: 'Hostel detail page screenshot, scrolled down further',
                    },
                ],
            },
        ],
    },
    {
        title: 'Yelp Big Data Pipeline',
        description:
            'What do you do with more reviews than you could ever read? I took the Yelp Open Dataset and played around with Hadoop and Spark to see what I could find.',
        note: 'A lot of reviews. A lot of JSON.',
        stack: ['Hadoop', 'Spark', 'Python'],
        links: [
            {
                type: 'analysis',
                label: 'View Analysis',
                url: 'https://github.com/chungshing/yelp-data-pipeline/blob/main/Part%205%20Data%20Visualization/yelp_data_analysis.ipynb',
            },
            {
                type: 'github',
                label: 'GitHub',
                url: 'https://github.com/chungshing/yelp-data-pipeline',
            },
        ],
    },
];
