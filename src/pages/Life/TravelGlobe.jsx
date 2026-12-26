import { useEffect, useRef, useState } from 'react';
import {
    geoContains,
    geoDistance,
    geoGraticule10,
    geoInterpolate,
    geoOrthographic,
    geoPath,
} from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import atlas from 'world-atlas/countries-110m.json';
import { DREAM_TRIPS } from './content.js';
import { VISITED_COUNTRIES } from './visitedCountries.js';

const land = feature(atlas, atlas.objects.land);
const borders = mesh(atlas, atlas.objects.countries, (a, b) => a !== b);
const countries = feature(atlas, atlas.objects.countries).features;
const visits = VISITED_COUNTRIES.map((visit) => ({
    ...visit,
    shape: countries.find((country) => country.id === visit.id),
}));
const continents = new Set(visits.map(({ continent }) => continent)).size;
const territoryCount = visits.filter((visit) => visit.territory).length;
const countryCount = visits.length - territoryCount;
const graticule = geoGraticule10();
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const MIN_ZOOM = 1;
const MAX_ZOOM = 2;
const MAP_LABELS = [
    ['Africa', [20, 5]],
    ['Antarctica', [0, -82]],
    ['Asia', [91, 51]],
    ['Europe', [18, 53]],
    ['North America', [-104, 49]],
    ['South America', [-60, -15]],
    ['Australia', [134, -25]],
    ['Arctic Ocean', [-125, 83]],
    ['Atlantic Ocean', [-36, 14]],
    ['Indian Ocean', [78, -21]],
    ['Pacific Ocean', [-155, 6]],
    ['Southern Ocean', [100, -56]],
];
const home = visits.find(({ id }) => id === '702');
const stamps = visits
    .slice()
    .sort((a, b) => Number(b === home) - Number(a === home) || a.name.localeCompare(b.name));
const FLIGHT_DURATION = 1200;

function DreamTrips() {
    const [open, setOpen] = useState(false);
    return (
        <div className='lf-dreams'>
            <button
                type='button'
                className='lf-dream-toggle'
                aria-expanded={open}
                aria-controls='lf-dream-list'
                onClick={() => setOpen(!open)}
            >
                <span aria-hidden='true'>{open ? '▼' : '▶'}</span> My dream trips
            </button>
            <div id='lf-dream-list' className='lf-dream-list' data-open={open} aria-hidden={!open}>
                <div className='lf-dream-groups'>
                    {DREAM_TRIPS.map(({ group, trips }) => (
                        <div key={group}>
                            <h3>{group}</h3>
                            <ul>
                                {trips.map((trip) => (
                                    <li key={trip}>{trip}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <p className='lf-dream-note'>P.S. More places to come, once I pick them.</p>
            </div>
        </div>
    );
}

export default function TravelGlobe() {
    const canvasRef = useRef(null);
    const projection = useRef(null);
    const redraw = useRef(null);
    const camera = useRef({ longitude: -116, latitude: -20, zoom: MIN_ZOOM, radius: 0 });
    const drag = useRef(null);
    const hovering = useRef(false);
    const flight = useRef(null);
    const showLabels = useRef(true);
    const [labels, setLabels] = useState(true);
    const [hovered, setHovered] = useState(null);
    const [selected, setSelected] = useState(null);
    const [zoom, setZoom] = useState(MIN_ZOOM);
    const current = hovered ?? selected;

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;
        const map = geoOrthographic().clipAngle(90).precision(0.8);
        projection.current = map;
        const path = geoPath(map, context);
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let visible = false;
        let frame = 0;
        let previous = 0;
        let size = 0;

        function paint(shape, color, stroke = false) {
            context.beginPath();
            path(shape);
            if (stroke) {
                context.strokeStyle = color;
                context.stroke();
            } else {
                context.fillStyle = color;
                context.fill();
            }
        }

        function draw() {
            if (!size) return;
            const { longitude, latitude, zoom, radius } = camera.current;
            const center = size / 2;
            map.translate([center, center])
                .scale(radius * zoom)
                .rotate([longitude, latitude]);
            context.clearRect(0, 0, size, size);
            context.save();
            context.beginPath();
            context.arc(center, center, radius, 0, 2 * Math.PI);
            context.clip();
            context.fillStyle = '#214f51';
            context.fillRect(0, 0, size, size);
            context.lineWidth = 0.55;
            paint(graticule, '#b1d2c54d', true);
            paint(land, '#7d9c8b');
            paint(borders, '#25494991', true);
            for (const { shape } of visits) {
                if (shape) paint(shape, '#f0bd6d');
            }

            const shade = context.createRadialGradient(
                center * 0.65,
                center * 0.57,
                radius * 0.12,
                center,
                center,
                radius
            );
            shade.addColorStop(0, '#fff2ca24');
            shade.addColorStop(0.62, '#16383d00');
            shade.addColorStop(1, '#102e3b85');
            context.fillStyle = shade;
            context.fillRect(0, 0, size, size);

            if (flight.current) {
                const { interpolate, started } = flight.current;
                const progress = motion.matches
                    ? 1
                    : clamp((performance.now() - started) / FLIGHT_DURATION, 0, 1);
                const coordinates = Array.from({ length: 33 }, (_, index) =>
                    interpolate((progress * index) / 32)
                );
                context.save();
                context.lineCap = 'round';
                context.setLineDash([1, 4]);
                context.lineWidth = 3.5;
                paint({ type: 'LineString', coordinates }, '#56391e', true);
                context.lineWidth = 1.8;
                paint({ type: 'LineString', coordinates }, '#fff0be', true);
                context.restore();
            }

            const front = map.invert([center, center]);
            if (showLabels.current) {
                context.font = '600 11px system-ui';
                context.textAlign = 'center';
                context.textBaseline = 'middle';
                context.lineWidth = 2.5;
                context.strokeStyle = '#214f51';
                context.fillStyle = '#fff4d8';
                for (const [name, coordinates] of MAP_LABELS) {
                    if (geoDistance(front, coordinates) >= Math.PI / 2) continue;
                    const [x, y] = map(coordinates);
                    const halfWidth = context.measureText(name).width / 2;
                    if (
                        Math.hypot(Math.abs(x - center) + halfWidth, Math.abs(y - center) + 7) >
                        radius - 4
                    )
                        continue;
                    context.strokeText(name, x, y);
                    context.fillText(name, x, y);
                }
            }
            for (const { coordinates } of visits) {
                if (geoDistance(front, coordinates) >= Math.PI / 2) continue;
                const [x, y] = map(coordinates);
                context.beginPath();
                context.arc(x, y, 3.2, 0, 2 * Math.PI);
                context.fillStyle = '#ffe5a7';
                context.strokeStyle = '#624320';
                context.lineWidth = 1.2;
                context.fill();
                context.stroke();
            }
            context.restore();
        }

        function tick(time) {
            const elapsed = time - previous;
            if (elapsed >= 32) {
                if (!drag.current && !hovering.current && !flight.current) {
                    const view = camera.current;
                    view.longitude = (view.longitude + Math.min(elapsed, 50) * 0.002) % 360;
                    draw();
                } else if (flight.current && previous < flight.current.started + FLIGHT_DURATION) {
                    draw();
                }
                previous = time;
            }
            frame = requestAnimationFrame(tick);
        }

        function syncMotion() {
            cancelAnimationFrame(frame);
            draw();
            if (visible && !motion.matches) {
                previous = performance.now();
                frame = requestAnimationFrame(tick);
            }
        }

        function resize() {
            size = canvas.clientWidth;
            const density = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(size * density);
            canvas.height = canvas.width;
            context.setTransform(density, 0, 0, density, 0, 0);
            camera.current.radius = size / 2 - 5;
            draw();
        }

        redraw.current = draw;
        resize();
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(canvas);
        const visibility = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncMotion();
        });
        visibility.observe(canvas);
        motion.addEventListener('change', syncMotion);
        return () => {
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
            visibility.disconnect();
            motion.removeEventListener('change', syncMotion);
            redraw.current = null;
            projection.current = null;
        };
    }, []);

    function visitAt(event) {
        const map = projection.current;
        if (!map) return null;
        const rect = event.currentTarget.getBoundingClientRect();
        const point = [event.clientX - rect.left, event.clientY - rect.top];
        const [cx, cy] = map.translate();
        if (Math.hypot(point[0] - cx, point[1] - cy) > camera.current.radius) return null;
        const front = map.invert([cx, cy]);
        let pin = null;
        let nearest = 9;
        for (const visit of visits) {
            if (geoDistance(front, visit.coordinates) >= Math.PI / 2) continue;
            const [x, y] = map(visit.coordinates);
            const distance = Math.hypot(point[0] - x, point[1] - y);
            if (distance < nearest) {
                pin = visit;
                nearest = distance;
            }
        }
        const location = map.invert(point);
        return pin ?? visits.find(({ shape }) => shape && geoContains(shape, location)) ?? null;
    }

    function startDrag(event) {
        if (!event.isPrimary || event.button !== 0) return;
        const { clientX: x, clientY: y, pointerId } = event;
        const { longitude, latitude } = camera.current;
        drag.current = { x, y, pointerId, longitude, latitude, moved: false };
        event.currentTarget.setPointerCapture(pointerId);
    }

    function move(event) {
        const pointer = drag.current;
        if (!pointer) {
            if (event.pointerType === 'mouse') setHovered(visitAt(event));
            return;
        }
        if (event.pointerId !== pointer.pointerId) return;
        const dx = event.clientX - pointer.x;
        const dy = event.clientY - pointer.y;
        if (!pointer.moved && Math.hypot(dx, dy) < 5) return;
        pointer.moved = true;
        setHovered(null);
        const view = camera.current;
        const sensitivity = 80 / (Math.max(1, view.radius) * view.zoom);
        view.longitude = pointer.longitude + dx * sensitivity;
        view.latitude = clamp(pointer.latitude - dy * sensitivity, -85, 85);
        redraw.current?.();
    }

    function endDrag(event) {
        const pointer = drag.current;
        if (!pointer || event.pointerId !== pointer.pointerId) return;
        drag.current = null;
        if (!pointer.moved && event.type === 'pointerup') {
            selectVisit(visitAt(event));
            redraw.current?.();
        }
    }

    function changeZoom(step) {
        const next = clamp(camera.current.zoom + step, MIN_ZOOM, MAX_ZOOM);
        camera.current.zoom = next;
        setZoom(next);
        redraw.current?.();
    }

    function selectVisit(visit) {
        const interpolate =
            home && visit && visit !== home
                ? geoInterpolate(home.coordinates, visit.coordinates)
                : null;
        flight.current = interpolate ? { interpolate, started: performance.now() } : null;
        setSelected(visit);
        return interpolate;
    }

    function focusVisit(visit) {
        const interpolate = selectVisit(visit);
        const [longitude, latitude] = interpolate ? interpolate(0.5) : visit.coordinates;
        camera.current.longitude = -longitude;
        camera.current.latitude = -latitude;
        redraw.current?.();
    }

    return (
        <div className='lf-globe-layout'>
            <div className='lf-globe-view'>
                <canvas
                    ref={canvasRef}
                    className='lf-globe-canvas'
                    aria-hidden='true'
                    onPointerDown={startDrag}
                    onPointerMove={move}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    onLostPointerCapture={endDrag}
                    onPointerEnter={(event) => {
                        hovering.current = event.pointerType === 'mouse';
                    }}
                    onPointerLeave={() => {
                        hovering.current = false;
                        setHovered(null);
                    }}
                />
                <div className='lf-globe-zoom' role='group' aria-label='Globe zoom'>
                    <button
                        type='button'
                        onClick={() => changeZoom(-0.25)}
                        disabled={zoom === MIN_ZOOM}
                        aria-label='Zoom out'
                    >
                        −
                    </button>
                    <button
                        type='button'
                        onClick={() => changeZoom(0.25)}
                        disabled={zoom === MAX_ZOOM}
                        aria-label='Zoom in'
                    >
                        +
                    </button>
                </div>
                <label className='lf-globe-labels'>
                    <input
                        type='checkbox'
                        checked={labels}
                        onChange={(event) => {
                            showLabels.current = event.target.checked;
                            setLabels(event.target.checked);
                            redraw.current?.();
                        }}
                    />
                    Map labels
                </label>
            </div>
            <div className='lf-globe-details'>
                <p className='lf-globe-totals'>
                    <span>
                        <strong>{countryCount}</strong>{' '}
                        {countryCount === 1 ? 'country' : 'countries'}
                    </span>
                    {territoryCount > 0 && (
                        <span>
                            <strong>{territoryCount}</strong>{' '}
                            {territoryCount === 1 ? 'territory' : 'territories'}
                        </span>
                    )}
                    <span>
                        <strong>{continents}</strong>{' '}
                        {continents === 1 ? 'continent' : 'continents'}
                    </span>
                </p>
                <ul className='lf-globe-countries' aria-label='Home and travel destinations'>
                    {stamps.map((visit) => (
                        <li key={visit.id}>
                            <button
                                type='button'
                                aria-label={visit.name}
                                title={visit.name}
                                aria-pressed={selected === visit}
                                onMouseEnter={() => setHovered(visit)}
                                onMouseLeave={() => setHovered(null)}
                                onBlur={() => setHovered(null)}
                                onClick={() => focusVisit(visit)}
                            >
                                <img src={visit.flag} alt='' width='48' height='36' />
                            </button>
                        </li>
                    ))}
                </ul>
                <p className='lf-globe-visit' aria-live='polite'>
                    {current ? (
                        <>
                            <strong>{current.name}</strong>
                            <span>{current.visitLabel ?? current.dates.join(' · ')}</span>
                        </>
                    ) : (
                        <span>Drag the globe or pick a flag</span>
                    )}
                </p>
                <DreamTrips />
            </div>
        </div>
    );
}
