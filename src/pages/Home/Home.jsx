import usePals from '../../lib/usePals.js';
import useSwipeNavigation from '../../lib/useSwipeNavigation.js';
import { useEffect, useRef, useState } from 'react';
import HomeShell from './HomeShell.jsx';
import {
    ArrowUpRight,
    Coffee as CoffeeIcon,
    Github,
    Images,
    Linkedin,
    Play,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { LINKEDIN } from '../../data/site.js';
import MarginNote from '../../components/MarginNote.jsx';
import CoderCard from '../../components/CoderCard.jsx';
import GalleryImage from '../../components/GalleryImage.jsx';
import Navbar, { ACTIVE_SECTION_TOP } from '../../components/Navbar.jsx';
import ActiveMarker from '../../components/ActiveMarker.jsx';
import SiteFooter from '../../components/SiteFooter.jsx';
import { EDUCATION, getExperience } from '../../data/journey.js';
import { PROJECTS } from '../../data/projects.js';
import { STACK } from '../../data/stack.js';
import Coffee from './Coffee.jsx';
import stamp from './shophouse-stamp.svg';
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
            // Refresh at both local and Singapore hour boundaries.
            nextHour.setMinutes(60, 0, 0);
            const nextUtcHour = new Date(now);
            nextUtcHour.setUTCMinutes(60, 0, 0);
            timer = setTimeout(update, Math.min(nextHour, nextUtcHour) - now);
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

function Screenshot({ image, swipe }) {
    const [zoomed, setZoomed] = useState(false);
    return (
        <div className='screenshot' data-zoomed={zoomed || undefined}>
            <GalleryImage
                src={image.url}
                alt={image.alt}
                className='viewer-image'
                {...(!zoomed && swipe)}
            />
            <button
                type='button'
                className='screenshot-zoom'
                aria-label={zoomed ? 'Fit screenshot' : 'Enlarge screenshot'}
                onClick={() => setZoomed(!zoomed)}
            >
                {zoomed ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
            </button>
        </div>
    );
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

    const renderHighlight = (text) =>
        text.split(/(\*\*.+?\*\*|==.+?==)/).map((part, i) => {
            if (i % 2 === 0) return part;
            const Tag = part.startsWith('==') ? 'mark' : 'strong';
            return <Tag key={i}>{part.slice(2, -2)}</Tag>;
        });

    useEffect(() => {
        if (media) dialog.current.showModal();
    }, [media]);

    const navigateGallery = (event) => {
        if (!imageGallery) return;
        if (event.key === 'ArrowLeft') setCurrentImage((i) => Math.max(0, i - 1));
        if (event.key === 'ArrowRight')
            setCurrentImage((i) => Math.min(imageGallery.length - 1, i + 1));
    };

    function selectJourneyTab(event, tab) {
        // Centering a tab before activation can scroll the notebook back into About Me.
        const journey = event.currentTarget.closest('section');
        if (journey.getBoundingClientRect().top > ACTIVE_SECTION_TOP) {
            journey.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
        setJourneyTab(tab);
    }

    function scrollFromDesk(event) {
        const notebook = contentRef.current;
        if (
            event.ctrlKey ||
            event.shiftKey ||
            media ||
            notebook.contains(event.target) ||
            window.matchMedia('(max-width: 900px)').matches
        )
            return;

        // Short windows can give the profile cards their own scrollable area.
        const profile = event.target.closest('.hero-col');
        if (profile && profile.scrollHeight > profile.clientHeight) return;

        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? notebook.clientHeight : 1;
        notebook.scrollBy({ top: event.deltaY * unit, behavior: 'instant' });
    }

    if (!ready) return <HomeShell />;
    return (
        <HomeShell
            onWheel={scrollFromDesk}
            navigation={<Navbar scrollRef={contentRef} />}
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
                        onClose={(event) => {
                            // A queued close event can arrive after another project has opened.
                            if (!event.currentTarget.open) setMedia(null);
                        }}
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

                                <Screenshot
                                    key={imageGallery[currentImage].url}
                                    image={imageGallery[currentImage]}
                                    swipe={screenshotSwipe}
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
                <main id='notebook' tabIndex={-1} className='content-col' ref={contentRef}>
                    <section id='about'>
                        <p className='eyebrow'>behind the keyboard</p>
                        <h2 tabIndex={-1}>About Me</h2>
                        <p className='subtitle'>
                            Mostly curious. Occasionally caffeinated.
                            <span className='subtitle-mark' aria-hidden='true'>
                                &nbsp;
                                <CoffeeIcon size='1em' strokeWidth={1.6} />
                            </span>
                        </p>
                        <div className='about-copy'>
                            <p>
                                I've always been curious about how things work, especially the bits
                                behind the screen. That's how I got into programming.
                            </p>
                            <p>
                                These days, I'm mostly building web apps, tinkering with AI agents
                                and finding little ways to automate the repetitive stuff.
                            </p>
                            <p>
                                I still get a kick out of{' '}
                                <em>turning a random idea into something that actually works</em>.
                                Half the fun is figuring it out along the way.
                            </p>
                        </div>
                        <MarginNote>✎ most of my ideas start with “what if…”</MarginNote>
                        <CoderCard />
                    </section>

                    <hr className='section-divider' />

                    <section id='experience'>
                        <p className='eyebrow'>learning by building</p>
                        <h2 id='journey-heading' tabIndex={-1}>
                            Journey
                        </h2>
                        <p className='subtitle'>A few stops along the way.</p>

                        <div
                            className='notebook-tabs mono'
                            role='group'
                            aria-labelledby='journey-heading'
                        >
                            <button
                                className={`notebook-tab ${journeyTab === 'experience' ? 'active' : ''}`}
                                aria-pressed={journeyTab === 'experience'}
                                aria-controls='journey-entries'
                                onClick={(event) => selectJourneyTab(event, 'experience')}
                            >
                                work
                            </button>
                            <button
                                className={`notebook-tab ${journeyTab === 'education' ? 'active' : ''}`}
                                aria-pressed={journeyTab === 'education'}
                                aria-controls='journey-entries'
                                onClick={(event) => selectJourneyTab(event, 'education')}
                            >
                                studies
                            </button>
                            <ActiveMarker className='journey-underline' active={journeyTab} />
                        </div>

                        <div
                            key={journeyTab}
                            id='journey-entries'
                            className='project-list'
                            data-journey={journeyTab}
                        >
                            {journeyTab === 'experience'
                                ? getExperience().map(({ company, tenure, roles }) => (
                                      <article
                                          className='card project-card journey-card'
                                          key={company}
                                      >
                                          <header className='journey-company'>
                                              <h3>{company}</h3>
                                              <span className='journey-meta mono'>{tenure}</span>
                                          </header>
                                          <ol className='journey-timeline'>
                                              {roles.map((e) => (
                                                  <li
                                                      key={e.role + e.period}
                                                      data-status={e.status}
                                                  >
                                                      <h4 className='journey-role'>{e.role}</h4>
                                                      <p className='journey-period mono'>
                                                          {e.period}
                                                      </p>
                                                      <p className='journey-meta journey-role-meta mono'>
                                                          <span className='journey-meta-type'>
                                                              {e.type}
                                                          </span>{' '}
                                                          <span className='journey-meta-detail'>
                                                              <span
                                                                  className='journey-meta-divider'
                                                                  aria-hidden='true'
                                                              >
                                                                  ·{' '}
                                                              </span>
                                                              {e.location} · {e.mode}
                                                          </span>
                                                      </p>
                                                      {e.description && (
                                                          <p className='project-description'>
                                                              {e.description}
                                                          </p>
                                                      )}
                                                      {e.highlights && (
                                                          <ul className='journey-highlights'>
                                                              {e.highlights.map((highlight) => (
                                                                  <li key={highlight}>
                                                                      {renderHighlight(highlight)}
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
                                              <p className='journey-publication'>{e.link.title}</p>
                                          )}
                                          {e.link && (
                                              <div className='project-actions'>
                                                  <a
                                                      href={e.link.href}
                                                      target='_blank'
                                                      rel='noreferrer'
                                                      className='notebook-link'
                                                  >
                                                      {e.link.label}{' '}
                                                      <ArrowUpRight size={16} aria-hidden='true' />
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
                        <h2 tabIndex={-1}>Side Projects</h2>
                        <p className='subtitle'>
                            Things I built, broke, and fixed.
                            <span className='subtitle-mark' aria-hidden='true'>
                                &nbsp;✦
                            </span>
                        </p>
                        <div className='project-list'>
                            {PROJECTS.map((p) => (
                                <article className='card project-card project-entry' key={p.title}>
                                    <header className='project-header'>
                                        <h3>{p.title}</h3>
                                        <div className='project-actions'>
                                            {p.links.map((link, i) => {
                                                if (
                                                    link.type === 'screenshots' ||
                                                    link.type === 'video'
                                                ) {
                                                    return (
                                                        <button
                                                            key={i}
                                                            className='notebook-link'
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
                                                            {link.type === 'video' ? (
                                                                <Play
                                                                    size={16}
                                                                    aria-hidden='true'
                                                                />
                                                            ) : (
                                                                <Images
                                                                    size={16}
                                                                    aria-hidden='true'
                                                                />
                                                            )}
                                                            {link.label}
                                                        </button>
                                                    );
                                                }
                                                const Icon =
                                                    link.type === 'github' ? Github : ArrowUpRight;
                                                return (
                                                    <a
                                                        key={i}
                                                        className='notebook-link'
                                                        href={link.url}
                                                        aria-label={`${link.label} for ${p.title}`}
                                                        target='_blank'
                                                        rel='noreferrer'
                                                    >
                                                        <Icon
                                                            className={
                                                                link.type === 'github'
                                                                    ? undefined
                                                                    : 'project-arrow'
                                                            }
                                                            size={16}
                                                            aria-hidden='true'
                                                        />
                                                        {link.label}
                                                    </a>
                                                );
                                            })}
                                        </div>
                                    </header>
                                    <p className='project-description'>{p.description}</p>
                                    {p.note && <p className='project-note'>{p.note}</p>}
                                    <p className='project-stack mono'>
                                        <span>Built with</span>{' '}
                                        <span className='project-tools'>
                                            {p.stack.map((tool, index) => (
                                                <span key={tool}>
                                                    {index > 0 && <span> · </span>}
                                                    {tool}
                                                </span>
                                            ))}
                                        </span>
                                    </p>
                                </article>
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
                                <div className='stack-group' key={group}>
                                    <h3 className='stack-group-label mono'>{group}</h3>
                                    <ul className='stack-grid'>
                                        {tools.map((t) => (
                                            <li className='tag' key={t.name}>
                                                <i aria-hidden='true' className={t.icon}></i>{' '}
                                                {t.name}
                                            </li>
                                        ))}
                                    </ul>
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
                        <p className='eyebrow'>over coffee</p>
                        <h2 tabIndex={-1}>Let's Connect</h2>
                        <p className='subtitle'>Always up for a good conversation.</p>
                        <div className='contact-postcard'>
                            <img src={stamp} alt='' width='144' height='128' />
                            <p>
                                Got an opportunity in mind, something you're building or a coffee
                                spot in Singapore I should try?
                            </p>
                            <p>I'd love to hear about it.</p>
                            <a
                                className='contact-link'
                                href={LINKEDIN}
                                target='_blank'
                                rel='noopener noreferrer'
                            >
                                <Linkedin size={16} aria-hidden='true' />
                                Say hi on LinkedIn
                                <ArrowUpRight size={16} aria-hidden='true' />
                            </a>
                        </div>
                    </section>
                </main>
            </div>
        </HomeShell>
    );
}
