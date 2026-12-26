// List each company's roles from newest to oldest.
export const EXPERIENCE = [
    {
        company: 'Thoughtworks',
        started: '2027-01',
        roles: [
            {
                role: 'Associate Developer',
                type: 'Full-time',
                location: 'Singapore',
                mode: 'Hybrid',
                period: 'Jan 2027 — Present',
                description:
                    'Building software and solving problems alongside cross-functional teams.',
            },
        ],
    },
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
                    'A year of getting familiar with semiconductor workflows and finding ways to make everyday processes a little less manual.',
                highlights: [
                    'Shipped **2 manufacturing workflows** to production within the existing MES application, automating **4 out of 5** manual approval steps and saving approximately **8** hours of manual work per week.',
                    'Extended the MES application functionality with **Java and JavaScript**, implementing backend and frontend enhancements to support manufacturing operations.',
                    'Owned feature development **end-to-end**, from gathering requirements with process engineers to implementation, testing, and production deployment.',
                ],
            },
        ],
    },
    {
        company: 'NCS Pte Ltd',
        tenure: '7 months',
        roles: [
            {
                role: 'Software Developer / Tester',
                type: 'Internship',
                location: 'Singapore',
                mode: 'On-site',
                period: 'Aug 2019 — Feb 2020',
                description:
                    'Where I first got my hands dirty with real-world software development, from building APIs to testing features and chasing down bugs.',
                highlights: [
                    'Spent time building **Java APIs** and figuring out how the backend connects with the rest of the application.',
                    'Got involved in the frontend too, working with **HTML and JavaScript** on the AGC Intelligent Workspace.',
                    'Put new features through their paces with **80+ test cases**, catching bugs along the way.',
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
            label: 'Read →',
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
