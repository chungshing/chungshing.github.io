function formatTenure(elapsedMonths) {
    if (elapsedMonths < 0) return 'Incoming';
    if (elapsedMonths === 0) return 'Since Jan 2027';
    const years = Math.floor(elapsedMonths / 12);
    const months = elapsedMonths % 12;
    return [
        years && (years === 1 ? '1 year' : years + ' years'),
        months && (months === 1 ? '1 month' : months + ' months'),
    ]
        .filter(Boolean)
        .join(' ');
}

export function getExperience(now = new Date()) {
    // The role starts at midnight in Singapore (UTC+8), wherever the visitor lives.
    const local = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    const elapsedMonths = (local.getUTCFullYear() - 2027) * 12 + local.getUTCMonth();
    const incoming = elapsedMonths < 0;
    return [
        {
            company: 'Thoughtworks',
            tenure: formatTenure(elapsedMonths),
            roles: [
                {
                    role: 'Associate Developer',
                    type: 'Full-time',
                    location: 'Singapore',
                    mode: 'Hybrid',
                    period: incoming ? 'Starting Jan 2027' : 'Jan 2027 — Present',
                    description: incoming
                        ? null
                        : 'Building software and solving problems alongside cross-functional teams.',
                },
            ],
        },
        ...PAST_EXPERIENCE,
    ];
}

const PAST_EXPERIENCE = [
    {
        company: 'STMicroelectronics',
        tenure: '1 year',
        roles: [
            {
                role: 'MES Software Engineer',
                type: 'Internship',
                location: 'Singapore',
                mode: 'Hybrid',
                period: 'May 2025 — Apr 2026',
                description:
                    'A year spent figuring out how semiconductors are made and making everyday tasks a little less manual.',
                highlights: [
                    'Automated **4 out of 5 approval steps**, saving roughly **8 hours a week**.',
                    'Shipped **2 manufacturing workflows** in the MES using Java and JavaScript.',
                    'Worked with process engineers to figure out what they needed, then built, tested and shipped the features.',
                ],
            },
        ],
    },
    {
        company: 'NCS Pte Ltd',
        tenure: '6 months',
        roles: [
            {
                role: 'Software Developer / Tester',
                type: 'Internship',
                location: 'Singapore',
                mode: 'On-site',
                period: 'Sep 2019 — Feb 2020',
                description:
                    'Where I first got my hands dirty with real-world software development, from building APIs to testing features and chasing down bugs.',
                highlights: [
                    'Built **Java APIs** for the backend.',
                    'Worked on the AGC Intelligent Workspace frontend with **HTML and JavaScript**.',
                    'Ran **80+ test cases** to catch bugs in new features.',
                ],
            },
        ],
    },
];

export const EDUCATION = [
    {
        role: 'Bachelor of Engineering with Honours in ICT (Software Engineering)',
        org: 'Singapore Institute of Technology • Singapore',
        period: '2022 — 2026',
        description:
            'Four years of lectures, group projects, late-night coding, and figuring things out along the way. Somewhere in between, I even ended up co-authoring a research paper on vishing attacks.',
        link: {
            label: 'Read paper',
            title: '✦ Published at IEEE SOLI 2023 • Detecting Vishing Attacks...',
            href: 'https://ieeexplore.ieee.org/document/10425272',
        },
    },
    {
        role: 'Diploma in Multimedia & Infocomm Technology',
        org: 'Nanyang Polytechnic • Singapore',
        period: '2019 — 2022',
        description:
            'This was where I started getting into programming, building web applications, working with databases, and discovering that I actually enjoyed making things with code.',
    },
];
