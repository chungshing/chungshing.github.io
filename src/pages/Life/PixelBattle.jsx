import { useEffect, useRef, useState } from 'react';

const ink = '#302337';
const teams = [
    [ink, '#22505a', '#388f89', '#92e6cd', '#fff4cc'],
    [ink, '#482859', '#8652a8', '#f5bb58', '#fff4cc'],
];
const hood = [
    '   000000   ',
    '  01333220  ',
    ' 0122222220 ',
    ' 01211111100',
    ' 01000000000',
    ' 01000300300',
    '  010000000 ',
    '  033222220 ',
    ' 0011221100 ',
    ' 0201121030 ',
    ' 0100000010 ',
    '  02223220  ',
    '  00000000  ',
];

// Transparent sheets from patch-gg/pixelfx 5294518, rendered at 24 fps without actors.
// Each entry stores frame dimensions, pivot and frame count. See public/pixelfx/LICENSE.txt.
const sheets = {
    'lightning-strike': [60, 66, 30, 57, 73, 1.6],
    'blizzard-vortex': [64, 58, 32, 51, 48, 1.6],
    'double-slash': [164, 108, 44, 92, 20],
    uppercut: [132, 128, 48, 110, 21],
    parry: [200, 112, 100, 96, 25],
};
function drawEffect(ctx, image, move, elapsed, x, dir) {
    const [w, h, px, py, count, divisor = 3] = sheets[move];
    const frame = Math.floor(elapsed * 24);
    if (frame < 0 || frame >= count || !image?.naturalWidth) return;
    const cols = image.naturalWidth / w;
    ctx.save();
    ctx.translate(Math.round(x), 36);
    ctx.scale(dir, 1);
    ctx.drawImage(
        image,
        (frame % cols) * w,
        Math.floor(frame / cols) * h,
        w,
        h,
        -px / divisor,
        -py / divisor,
        w / divisor,
        h / divisor
    );
    ctx.restore();
}

function paint(ctx, time, move, images) {
    const lightning = move === 'lightning-strike';
    const ice = move === 'blizzard-vortex';
    const storm = lightning || ice;
    const special = move === 'dodge' || move === 'fireball';
    const attacker = storm || special ? 1 : 0;
    const block = move === 'parry';
    const upper = move === 'uppercut';
    ctx.clearRect(0, 0, 112, 40);
    const dot = (x, y, c, w = 1, h = 1) => {
        ctx.fillStyle = c;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const ramp = (start, duration) => Math.min(1, Math.max(0, (time - start) / duration));
    const swing = ramp(0.85, 0.16);
    const launch = Math.sin(Math.PI * ramp(1, 0.72));
    const hit = special ? 1.43 : 1;
    const recoil = ramp(hit, 0.14) - ramp(hit + 0.45, 0.48);
    const dash = ramp(0.28, 0.48) - ramp(hit + 0.32, 0.54);
    const pos = [];
    for (let i = 0; i < 2; i++) {
        const active = i === attacker;
        const dir = i ? -1 : 1;
        const p = teams[i];
        const step = Math.round(Math.sin(time * 18) * 2);
        const advance = storm
            ? active
                ? 4
                : 12
            : special
              ? 5
              : block
                ? 26
                : active
                  ? upper
                      ? 43
                      : 37
                  : 18;
        let x =
            (i ? 94 : 18) +
            dir *
                (advance * dash -
                    (block ? 9 * recoil : active || move === 'dodge' ? 0 : 14 * recoil));
        if (storm && !active)
            x =
                18 +
                12 * (ramp(0.1, 0.5) - ramp(1.94, 0.5)) +
                (ice ? 6 * Math.sin(time * 15) * ramp(0.5, 0.4) * (1 - ramp(1.65, 0.3)) : 0);
        pos.push(x);
        let lift = active ? 0 : 7 * recoil;
        if (upper) lift = active ? 8 * Math.sin(Math.PI * ramp(0.91, 0.55)) : 10 * launch;
        if (move === 'dodge' && !active) lift = 17 * Math.sin(Math.PI * ramp(1.14, 0.64));
        if (block) lift = 4 * recoil;
        if (storm && !active)
            lift = ice
                ? 12 * Math.sin(Math.PI * ramp(0.62, 1.28))
                : 5 * Math.abs(Math.sin(12 * (time - 1))) * (ramp(0.98, 0.06) - ramp(1.5, 0.15));
        const y = 36 - lift;
        dot(x - 10, 36, '#71402d38', 20, 2);
        dot(x - 6, 36, '#71402d44', 12);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        ctx.scale(dir, 1);
        if (upper && !active) ctx.rotate(launch * 0.65);
        const bob =
            Math.round(Math.sin(time * 6)) +
            (active ? Math.round(2 * (ramp(0.7, 0.15) - swing)) : 0);
        for (const side of [-1, 1]) {
            const foot = side * (4 + (dash > 0 && dash < 1 ? step : 0));
            dot(foot - 2, -5, ink, 5, 5);
            dot(foot - 1, -4, p[1], 3, 2);
            dot(foot, -2, ink, 4, 2);
        }
        ctx.translate(0, bob);
        for (let k = 0; k < 10; k++) {
            const h = -11 + Math.sin(time * 9 - k * 0.6) * 1.5;
            dot(-4 - k, h, p[1], 1, 3);
            dot(-4 - k, h, p[3], 1, 1);
        }
        hood.forEach((row, r) =>
            [...row].forEach((v, c) => {
                if (v !== ' ') dot(c - 6, r - 17, p[v]);
            })
        );
        if (i === 1) {
            // Pointed hat, flared robe and a crystal staff that lifts as the mage casts.
            for (let row = 0; row < 8; row++) {
                const width = 2 + row;
                const left = -7 + Math.floor(row / 2);
                dot(left, -24 + row, ink, width + 2);
                dot(left + 1, -24 + row, p[row === 7 ? 3 : 2], width);
            }
            dot(-9, -16, ink, 18, 2);
            dot(-7, -15, p[2], 14);
            dot(-6, -6, p[1], 12, 3);
            dot(-7, -3, ink, 14, 2);
            dot(-6, -3, p[3], 12);
            const cast = active ? ramp(0.15, 0.52) - ramp(storm ? 1.65 : 1.05, 0.42) : 0;
            const top = -17 - 6 * cast;
            const gem = ice ? '#6ae6ff' : lightning ? '#cfadff' : special ? '#ff743d' : p[3];
            dot(7, top, ink, 3, 17);
            dot(8, top, p[3], 1, 16);
            dot(6, top - 2, ink, 5, 5);
            dot(7, top - 3, ink, 3, 7);
            dot(7, top - 2, gem, 3, 5);
            dot(8, top - 1, '#fff', 1, 2);
            if (cast > 0.3)
                for (let k = 0; k < 6; k++) {
                    const a = time * 6 + (k * Math.PI) / 3;
                    dot(8 + 6 * Math.cos(a), top + 6 * Math.sin(a), gem, 2, 2);
                }
            ctx.restore();
            continue;
        }
        let angle = active
            ? -0.9 - 1.45 * ramp(0.58, 0.26) + 2.7 * swing - 1.25 * ramp(hit + 0.24, 0.36)
            : -0.98;
        if (upper && active)
            angle = -0.8 + 1.3 * ramp(0.6, 0.3) - 2 * ramp(0.9, 0.14) + 0.7 * ramp(1.3, 0.4);
        if (block) angle = -0.98 + 0.52 * dash;
        if (move === 'double-slash' && active) angle -= 1.7 * (ramp(1, 0.11) - ramp(1.15, 0.42));
        for (let k = 0; k < 13; k++) {
            const a = 6 + k * Math.cos(angle),
                b = -6 + k * Math.sin(angle);
            dot(a - 1, b - 1, ink, 3, 3);
        }
        for (let k = 2; k < 13; k++)
            dot(6 + k * Math.cos(angle), -6 + k * Math.sin(angle), k < 4 ? p[3] : p[4]);
        dot(4, -8, ink, 4, 4);
        dot(5, -7, p[2], 2, 2);
        ctx.restore();
    }
    const p = [ink, '#843d43', '#d75c39', '#ffbc52', '#fff4cc'],
        dir = attacker ? -1 : 1;
    if (storm) {
        ctx.save();
        if (ice) ctx.globalAlpha = ramp(0.16, 0.24) * (1 - ramp(1.8, 0.36));
        drawEffect(ctx, images[move], move, time - (ice ? 0.16 : 0.24), 30, 1);
        ctx.restore();
        return;
    }
    if (!special) {
        const start = block ? 1 : upper ? 0.924 : 0.84;
        const origin = block ? 56 : upper ? 61 : 55;
        drawEffect(ctx, images[move], move, time - start, origin, dir);
        return;
    }
    const dodge = move === 'dodge';
    if (time >= 0.96 && time < (dodge ? 1.8 : hit)) {
        const ball = pos[attacker] + dir * 140 * (time - 0.96);
        for (let k = 0; k < 22; k++) {
            const h = Math.ceil((22 - k) / 5);
            dot(ball - dir * k, 26 - h + Math.sin(k * 0.6 + time * 40), p[2], 2, h * 2);
            dot(ball - dir * k, 26 - h / 2, p[3], 2, h);
        }
        dot(ball - 2, 24, p[4], 5, 5);
    }
    if (dodge) return;
    const burst = ramp(hit, 0.32);
    if (burst > 0 && burst < 1) {
        for (let k = 0; k < 14; k++) {
            const radius = 4 + burst * (k % 2 ? 19 : 10);
            const x = pos[1 - attacker] - dir * 5 + Math.cos(k * 2.4) * radius;
            const y = 23 + Math.sin(k * 2.4) * radius * 0.68;
            dot(x, y, p[(k % 3) + 2], Math.ceil(3 * (1 - burst)), 2);
        }
    }
}

export default function PixelBattle() {
    const canvas = useRef(null);
    const [paused, setPaused] = useState(false);
    const clock = useRef({ time: 0, round: 0 });
    useEffect(() => {
        if (paused) return;
        const el = canvas.current;
        const ctx = el.getContext('2d');
        const state = clock.current;
        const moves = [
            'lightning-strike',
            'double-slash',
            'blizzard-vortex',
            'uppercut',
            'dodge',
            'parry',
            'fireball',
            'double-slash',
        ];
        const images = {};
        let interval;
        const observer = new IntersectionObserver(([entry]) => {
            clearInterval(interval);
            if (!entry.isIntersecting) return;
            for (const name of Object.keys(sheets)) {
                if (images[name]) continue;
                images[name] = new Image();
                images[name].src = '/pixelfx/' + name + '.png';
            }
            interval = setInterval(() => {
                if (document.hidden) return;
                state.time += 1 / 24;
                const move = moves[state.round];
                paint(ctx, state.time, move, images);
                if (state.time >= (move === 'parry' ? 1.92 : move === 'dodge' ? 2.24 : 2.8)) {
                    state.time = 0;
                    state.round = (state.round + 1) % moves.length;
                }
            }, 1000 / 24);
        });
        observer.observe(el);
        return () => {
            observer.disconnect();
            clearInterval(interval);
        };
    }, [paused]);
    return (
        <button
            className='lf-battle'
            aria-label={paused ? 'Resume pixel battle' : 'Pause pixel battle'}
            title={paused ? 'Resume battle' : 'Pause battle'}
            onClick={() => setPaused(!paused)}
        >
            <canvas width='112' height='40' ref={canvas} aria-hidden='true' />
        </button>
    );
}
