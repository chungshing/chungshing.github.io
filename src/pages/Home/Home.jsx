import usePals from '../../lib/usePals.js';
import useSwipeNavigation from '../../lib/useSwipeNavigation.js';
import { useEffect, useRef, useState } from 'react';
import HomeShell from './HomeShell.jsx';
import { ArrowUpRight } from 'lucide-react';
import { LINKEDIN } from '../../data/site.js';
import MarginNote from '../../components/MarginNote.jsx';
import Navbar from '../../components/Navbar.jsx';
import SiteFooter from '../../components/SiteFooter.jsx';
import { EDUCATION, EXPERIENCE } from '../../data/journey.js';
import { PROJECTS } from '../../data/projects.js';
import { STACK } from '../../data/stack.js';
import Coffee from './Coffee.jsx';
import leaves from './leaves.svg';
import './home.css';

// Repeat the same café palette each year using the visitor's local calendar.
function useCafeClock() {
    const [clock, setClock] = useState({});
    useEffect(() => {
        const previewLight = import.meta.env.DEV
            ? new URLSearchParams(window.location.search).get('cafe-light')
            : null;
        let timer;
        function update() {
            clearTimeout(timer);
            const now = new Date();
            const month = now.getMonth();
            const seasons = ['winter', 'spring', 'summer', 'autumn'];
            const hour = now.getHours();
            const localLight = hour < 6 || hour >= 20 ? 'night' : hour >= 17 ? 'dusk' : 'day';
            const light = ['day', 'dusk', 'night'].includes(previewLight)
                ? previewLight
                : localLight;
            setClock({ season: seasons[Math.floor(((month + 1) % 12) / 3)], light });
            const nextHour = new Date(now);
            nextHour.setMinutes(60, 0, 0);
            timer = setTimeout(update, nextHour - now);
        }

        update();
        window.addEventListener('focus', update);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('focus', update);
        };
    }, []);
    return clock;
}

function currentTenure(started) {
    const [year, month] = started.split('-').map(Number);
    const today = new Date();
    const elapsedMonths = (today.getFullYear() - year) * 12 + today.getMonth() - (month - 1);
    if (elapsedMonths <= 0) {
        const startDate = new Date(year, month - 1);
        const label = new Intl.DateTimeFormat('en-SG', {
            month: 'short',
            year: 'numeric',
        }).format(startDate);
        return `Since ${label}`;
    }
    const years = Math.floor(elapsedMonths / 12);
    const months = elapsedMonths % 12;
    return [
        years && (years === 1 ? '1 year' : years + ' years'),
        months && (months === 1 ? '1 month' : months + ' months'),
    ]
        .filter(Boolean)
        .join(' ');
}

export default function Home({ ready }) {
    const catReady = usePals();
    const { season, light } = useCafeClock();
    const toolboxRef = useRef(null);
    const [loadIcons, setLoadIcons] = useState(false);
    useEffect(() => {
        if (!ready) return;
        if (!('IntersectionObserver' in window)) {
            setLoadIcons(true);
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setLoadIcons(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '600px 0px' }
        );
        observer.observe(toolboxRef.current);
        return () => observer.disconnect();
    }, [ready]);

    const contentRef = useRef(null);
    const [journeyTab, setJourneyTab] = useState('experience');
    const dialog = useRef(null);
    const [media, setMedia] = useState(null);
    const imageGallery = media?.images;
    const [currentImage, setCurrentImage] = useState(0);
    const screenshotCount = imageGallery?.length ?? 0;
    const screenshotSwipe = useSwipeNavigation(screenshotCount > 1, (direction) => {
        setCurrentImage((index) => Math.max(0, Math.min(screenshotCount - 1, index + direction)));
    });

    // **text** in the data files becomes <strong>
    const renderBold = (s) =>
        s.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

    useEffect(() => {
        if (media) dialog.current.showModal();
    }, [media]);

    const navigateGallery = (event) => {
        if (!imageGallery) return;
        if (event.key === 'ArrowLeft') setCurrentImage((i) => Math.max(0, i - 1));
        if (event.key === 'ArrowRight')
            setCurrentImage((i) => Math.min(imageGallery.length - 1, i + 1));
    };

    if (!ready) return <HomeShell />;
    return (
        <HomeShell
            catReady={catReady}
            light={light}
            table={
                <>
                    <img className='leaf-shadow' src={leaves} alt='' />
                    <Coffee season={season} />
                </>
            }
            footer={
                <>
                    <SiteFooter motto='build · break · learn · repeat' />

                    <dialog
                        ref={dialog}
                        className='video-modal-backdrop'
                        aria-label={media?.title}
                        onKeyDown={navigateGallery}
                        onClose={() => setMedia(null)}
                        onClick={(event) => {
                            if (event.target === event.currentTarget) dialog.current.close();
                        }}
                    >
                        {media?.type === 'video' && (
                            <div className='video-modal'>
                                <button
                                    className='video-modal-close'
                                    onClick={() => dialog.current.close()}
                                    aria-label='Close video'
                                >
                                    ✕
                                </button>
                                <video
                                    src={media.url}
                                    aria-label={media.title}
                                    controls
                                    autoPlay
                                    muted
                                />
                            </div>
                        )}
                        {imageGallery && (
                            <div className='image-viewer'>
                                <button
                                    className='image-viewer-close'
                                    onClick={() => dialog.current.close()}
                                    aria-label='Close'
                                >
                                    ×
                                </button>

                                <h3 className='image-title'>{media.title}</h3>

                                <img
                                    src={imageGallery[currentImage].url}
                                    alt={imageGallery[currentImage].alt}
                                    className='viewer-image'
                                    draggable={false}
                                    {...screenshotSwipe}
                                />

                                <div className='viewer-controls'>
                                    <button
                                        className='project-btn'
                                        aria-disabled={currentImage === 0}
                                        tabIndex={currentImage === 0 ? -1 : undefined}
                                        onClick={() =>
                                            setCurrentImage((index) => Math.max(0, index - 1))
                                        }
                                    >
                                        ← Previous
                                    </button>

                                    <span className='mono' role='status' aria-atomic='true'>
                                        {currentImage + 1} / {imageGallery.length}
                                    </span>

                                    <button
                                        className='project-btn'
                                        aria-disabled={currentImage === imageGallery.length - 1}
                                        tabIndex={
                                            currentImage === imageGallery.length - 1
                                                ? -1
                                                : undefined
                                        }
                                        onClick={() =>
                                            setCurrentImage((index) =>
                                                Math.min(screenshotCount - 1, index + 1)
                                            )
                                        }
                                    >
                                        Next →
                                    </button>
                                </div>

                                <div className='viewer-dots'>
                                    {imageGallery.map((image, i) => (
                                        <button
                                            key={i}
                                            className={
                                                i === currentImage
                                                    ? 'viewer-dot active'
                                                    : 'viewer-dot'
                                            }
                                            aria-label={`Show image ${i + 1}: ${image.alt}`}
                                            aria-current={i === currentImage ? 'true' : undefined}
                                            onClick={() => setCurrentImage(i)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </dialog>
                </>
            }
        >
            <div className='spine' aria-hidden='true'>
                <span className='spine-ring' />
                <span className='spine-ring' />
                <span className='spine-ring' />
                <span className='spine-ring' />
                <span className='spine-ring' />
                <span className='spine-ring' />
            </div>

            <div className='content-wrap'>
                <main className='content-col' ref={contentRef}>
                    <section id='about'>
                        <p className='eyebrow'>behind the keyboard</p>
                        <h2 tabIndex={-1}>About Me</h2>
                        <p className='subtitle'>Mostly curious. Occasionally caffeinated.</p>
                        <div className='card about-card'>
                            <p>
                                I've always been curious about how things work, especially the bits
                                happening behind the screen. Eventually, that curiosity led me to
                                programming and the joy of{' '}
                                <strong>
                                    turning random ideas into something that actually works
                                </strong>
                                .
                            </p>
                            <p>
                                Most of my projects start with a random idea, something I want to
                                try, or a problem I think I can make a little easier. I enjoy
                                figuring things out along the way just as much as seeing the final
                                result.
                            </p>
                            <p>
                                Outside of coding, I'm usually following some kind of sport, gaming,
                                planning my next trip, or spending time with friends. There's always
                                something going on, and I like it that way.
                            </p>
                        </div>
                        <MarginNote>✎ curiosity is where my projects begin</MarginNote>
                    </section>

                    <hr className='section-divider' />

                    <section id='experience'>
                        <p className='eyebrow'>learning by building</p>
                        <h2 tabIndex={-1}>Journey</h2>
                        <p className='subtitle'>A few stops along the way.</p>

                        <div className='notebook-tabs mono'>
                            <button
                                className={`notebook-tab ${journeyTab === 'experience' ? 'active' : ''}`}
                                aria-pressed={journeyTab === 'experience'}
                                onClick={() => setJourneyTab('experience')}
                            >
                                work
                            </button>
                            <button
                                className={`notebook-tab ${journeyTab === 'education' ? 'active' : ''}`}
                                aria-pressed={journeyTab === 'education'}
                                onClick={() => setJourneyTab('education')}
                            >
                                studies
                            </button>
                        </div>

                        <div className='project-list' data-journey={journeyTab}>
                            {journeyTab === 'experience'
                                ? EXPERIENCE.map(({ company, tenure, started, roles }) => (
                                      <article
                                          className='card project-card journey-card'
                                          key={company}
                                      >
                                          <h3>{company}</h3>
                                          <p className='journey-meta mono'>
                                              {tenure ?? currentTenure(started)}
                                          </p>
                                          <ol className='journey-timeline'>
                                              {roles.map((e) => (
                                                  <li key={e.role + e.period}>
                                                      <h4 className='journey-role'>{e.role}</h4>
                                                      <p className='journey-meta mono'>
                                                          {e.type} • {e.location} • {e.mode}
                                                      </p>
                                                      <p className='journey-period mono'>
                                                          {e.period}
                                                      </p>
                                                      <p className='project-description'>
                                                          {e.description}
                                                      </p>
                                                      {e.highlights && (
                                                          <ul className='journey-highlights'>
                                                              {e.highlights.map((highlight) => (
                                                                  <li key={highlight}>
                                                                      {renderBold(highlight)}
                                                                  </li>
                                                              ))}
                                                          </ul>
                                                      )}
                                                  </li>
                                              ))}
                                          </ol>
                                      </article>
                                  ))
                                : EDUCATION.map((e) => (
                                      <div
                                          className='card project-card journey-card'
                                          key={e.role + e.org}
                                      >
                                          <h3>{e.role}</h3>
                                          <p className='journey-org'>{e.org}</p>
                                          <p className='journey-period mono'>{e.period}</p>
                                          <p className='project-description'>{e.description}</p>
                                          {e.link && (
                                              <p className='project-note mono'>{e.link.title}</p>
                                          )}
                                          {e.link && (
                                              <div className='project-actions'>
                                                  <a
                                                      href={e.link.href}
                                                      target='_blank'
                                                      rel='noreferrer'
                                                      className='project-btn project-btn-primary'
                                                  >
                                                      {e.link.label}
                                                  </a>
                                              </div>
                                          )}
                                      </div>
                                  ))}
                        </div>
                    </section>

                    <hr className='section-divider' />

                    <section id='projects' data-nosnippet=''>
                        <p className='eyebrow'>pages from the notebook</p>
                        <h2 tabIndex={-1}>Featured Work</h2>
                        <p className='subtitle'>Things I built, broke, and fixed.</p>
                        <div className='project-list'>
                            {PROJECTS.map((p) => (
                                <div className='card project-card' key={p.title}>
                                    <h3>{p.title}</h3>
                                    <p className='project-description'>{p.description}</p>
                                    {p.note && <p className='project-note mono'>{p.note}</p>}
                                    <div className='project-tags'>
                                        {p.stack.map((s) => (
                                            <span className='tag' key={s}>
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                    <div className='project-actions'>
                                        {p.links.map((link, i) => {
                                            if (
                                                link.type === 'screenshots' ||
                                                link.type === 'video'
                                            ) {
                                                return (
                                                    <button
                                                        key={i}
                                                        className='project-btn project-btn-primary'
                                                        aria-haspopup='dialog'
                                                        aria-label={`${link.label} for ${p.title}`}
                                                        onClick={() => {
                                                            setCurrentImage(0);
                                                            setMedia({
                                                                ...link,
                                                                title: p.title,
                                                            });
                                                        }}
                                                    >
                                                        {link.label} →
                                                    </button>
                                                );
                                            }
                                            return (
                                                <a
                                                    key={i}
                                                    className={
                                                        i === 0
                                                            ? 'project-btn project-btn-primary'
                                                            : 'project-btn'
                                                    }
                                                    href={link.url}
                                                    target='_blank'
                                                    rel='noreferrer'
                                                >
                                                    {link.label} →
                                                </a>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <hr className='section-divider' />

                    <section id='skills' ref={toolboxRef}>
                        {loadIcons && (
                            <link
                                rel='stylesheet'
                                href='https://cdnjs.cloudflare.com/ajax/libs/devicon/2.16.0/devicon.min.css'
                            />
                        )}
                        <p className='eyebrow'>on the desk</p>
                        <h2 tabIndex={-1}>Toolbox</h2>
                        <p className='subtitle'>Tools I reach for.</p>
                        <div className='stack-columns'>
                            {Object.entries(STACK).map(([group, tools]) => (
                                <div className='card stack-group' key={group}>
                                    <p className='stack-group-label mono'>{group}</p>
                                    <div className='stack-grid'>
                                        {tools.map((t) => (
                                            <span className='tag' key={t.name}>
                                                <i aria-hidden='true' className={t.icon}></i>{' '}
                                                {t.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <MarginNote>
                            ✎ The stack changes, but the goal stays the same: build something
                            useful.
                        </MarginNote>
                    </section>

                    <hr className='section-divider' />

                    <section id='contact'>
                        <h2 tabIndex={-1}>Let's Connect</h2>
                        <p className='contact-note'>
                            What are you building these days?
                            <br />
                            Tell me on{' '}
                            <a
                                className='linkedin-contact'
                                href={LINKEDIN}
                                target='_blank'
                                rel='noopener noreferrer'
                            >
                                LinkedIn
                                <ArrowUpRight size={18} aria-hidden='true' />
                            </a>
                        </p>
                    </section>
                </main>
            </div>

            <aside className='nav-col' aria-label='Page sections'>
                <Navbar scrollRef={contentRef} />
            </aside>
        </HomeShell>
    );
}
