import { drawArena } from './arena.js';
import { spells, arrows, finisher, finishers } from './battle.js';
import { drawEffect, loadSprite } from './battleSprites.js';
const ink = '#302337';
const outfit = (shadow, base, trim) => [ink, shadow, base, trim, '#fff4cc'];
const fighters = {
    sword: outfit('#22505a', '#388f89', '#92e6cd'),
    hammer: outfit('#714331', '#c36b39', '#ffda7c'),
    bow: outfit('#224732', '#558a4e', '#d1eb88'),
    claw: outfit('#6e2548', '#c34b6d', '#ffac9c'),
    scythe: outfit('#38365b', '#6364a5', '#bfcbff'),
};
const mages = {
    'lightning-strike': outfit('#482859', '#8652a8', '#f5bb58'),
    'blizzard-vortex': outfit('#253a70', '#4d8cbe', '#aeffff'),
    'dark-explosion': outfit('#33234d', '#574274', '#f28fd5'),
    'mana-burst': outfit('#533278', '#b053a3', '#ffc1eb'),
    smite: outfit('#704b3d', '#c48a47', '#fff6bf'),
    fireball: outfit('#792f3b', '#cb5136', '#ffbe68'),
};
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

export function paint(ctx, state) {
    const { time, move, weapon, hp } = state;
    if (move === 'spawn') {
        if (state.affinity !== 'fireball') loadSprite(state.affinity);
        loadSprite('respawn-beam');
    }
    if (hp.some((value) => value < 32)) {
        loadSprite('poof');
        loadSprite(finishers[weapon][1]);
        loadSprite(finishers.elementalist[1]);
    }
    const revival = move === 'resurrection';
    const idle = revival || move === 'spawn' || move === 'death';
    const lightning = move === 'lightning-strike';
    const ice = move === 'blizzard-vortex';
    const storm = spells.includes(move) && move !== 'fireball';
    const arrow = arrows.includes(move);
    const special = arrow || move === 'dodge' || move === 'fireball';
    const attacker = idle ? -1 : state.attacker;
    const block = move === 'parry';
    const upper = move === 'uppercut';
    ctx.clearRect(0, -14, 112, 54);
    const dot = (x, y, c, w = 1, h = 1) => {
        ctx.fillStyle = c;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    drawArena(ctx, dot, state);
    const ramp = (start, duration) => Math.min(1, Math.max(0, (time - start) / duration));
    const swing = ramp(0.85, 0.16);
    const launch = Math.sin(Math.PI * ramp(1, 0.72));
    const hit = state.hit;
    const recoil = ramp(hit, 0.14) - ramp(hit + 0.45, 0.48);
    const dash = ramp(0.28, 0.48) - ramp(hit + 0.32, 0.54);
    const pos = [];
    for (let i = 0; i < 2; i++) {
        const left = i ? 68 : 2;
        const health =
            revival && state.revived === i
                ? hp[i] * ramp(0.32, 0.65)
                : move === 'spawn'
                  ? 100 * ramp(0.45, 0.9)
                  : hp[i];
        const trail =
            !idle && time >= hit
                ? health + (state.before[i] - health) * (1 - ramp(hit + 0.12, 0.4))
                : health;
        dot(left, -13, ink, 42, 5);
        dot(left, -8, ink, 42, 4);
        dot(
            left + 1,
            -7,
            state.mana[i] === 100 ? '#ffd259' : '#69bcff',
            Math.round(state.mana[i] * 0.4),
            2
        );
        for (let k = 0; k < state.cooldowns[i].ultimate; k++)
            dot(left + 38 - k * 4, -7, '#ffe6a2', 2, 2);
        dot(left + 1, -12, '#ee9a51', Math.round(trail * 0.4), 3);
        dot(
            left + 1,
            -12,
            health < 30 ? '#e34f43' : i ? '#bb83db' : '#4ec7ac',
            Math.round(health * 0.4),
            3
        );
        for (let j = 1; j < 4; j++) dot(left + j * 10, -12, ink, 1, 1);
    }
    for (let i = 0; i < 2; i++) {
        const active = i === attacker;
        const dir = i ? -1 : 1;
        const p = i ? mages[state.affinity] : fighters[weapon];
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
        if (move === 'dash-strike' && active) x = 18 + 37 * (ramp(0.76, 0.16) - ramp(1.36, 0.48));
        if (move === 'earth-stomp' && active) x = 18 + 25 * dash;
        if (move === 'sword-combo' && active)
            x = 18 + 30 * dash + 7 * ramp(0.5, 1.1) * (1 - ramp(1.88, 0.54));
        if (idle) x = i ? 94 : 18;
        pos.push(x);
        if (move === 'death' && !hp[i]) {
            drawEffect(ctx, 'poof', time, x, 1);
            continue;
        }
        if (move === 'spawn' && time < 0.54) continue;
        let lift = idle || active ? 0 : 7 * recoil;
        if (upper) lift = active ? 8 * Math.sin(Math.PI * ramp(0.91, 0.55)) : 10 * launch;
        if (move === 'dodge' && !active) lift = 17 * Math.sin(Math.PI * ramp(1.14, 0.64));
        if (block) lift = 4 * recoil;
        if (storm && !active)
            lift = ice
                ? 12 * Math.sin(Math.PI * ramp(0.62, 1.28))
                : 5 * Math.abs(Math.sin(12 * (time - 1))) * (ramp(0.98, 0.06) - ramp(1.5, 0.15));
        if (move === 'ground-pound' && active) lift = 15 * Math.sin(Math.PI * ramp(0.34, 0.66));
        if (state.blocked && !active && move !== 'dodge') lift = 0;
        const victory = move === 'death';
        if (victory)
            lift = i
                ? 4 + 2 * Math.sin(time * 5)
                : 8 * Math.abs(Math.sin(Math.PI * 2 * ramp(0.2, 1)));
        const y = 36 - lift;
        dot(x - 10, 36, '#71402d38', 20, 2);
        dot(x - 6, 36, '#71402d44', 12);
        ctx.save();
        if (!i && ['phantom-rush', 'dash-strike', 'sword-combo', 'dagger-flurry'].includes(move)) {
            const trail = ramp(0.32, 0.48) - ramp(hit, 0.52);
            for (let j = 2; j > 0; j--) {
                ctx.globalAlpha = trail * (0.85 - j * 0.26);
                const dx = x - j * 12 * trail;
                hood.forEach((row, r) =>
                    [...row].forEach((v, c) => {
                        if (v !== ' ')
                            dot(
                                dx + c - 6,
                                y + r - 17,
                                v === '3' ? '#c3fbff' : v === '0' ? '#281949' : '#8364d5'
                            );
                    })
                );
                dot(dx - 5, y - 4, '#372453', 4, 4);
                dot(dx + 2, y - 4, '#372453', 4, 4);
                dot(dx - 13, y - 11, '#ac8ce2', 10, 2);
            }
            ctx.globalAlpha = 1;
        }
        ctx.translate(Math.round(x), Math.round(y));
        ctx.scale(dir, 1);
        if (revival && i === state.revived) ctx.globalAlpha = ramp(0.32, 0.45);
        if (move === 'spawn') ctx.globalAlpha = ramp(0.54, 0.75);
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
        if (!i) {
            if (weapon === 'hammer') {
                dot(-6, -17, p[3], 12, 2);
                for (const x of [-7, 5]) dot(x, -11, p[2], 3, 4);
            } else if (weapon === 'bow') {
                for (let k = 0; k < 7; k++) dot(-3 - k, -15 - k, p[3], 3, 2);
            } else if (weapon === 'claw') {
                for (const x of [-5, 2]) for (let k = 0; k < 4; k++) dot(x, -19 + k, p[2], k + 1);
            } else if (weapon === 'scythe') {
                dot(-4, -15, p[3], 8, 1);
                dot(0, -17, p[3], 1, 4);
            } else {
                dot(-3, -20, p[3], 5, 3);
                dot(-6, -19, p[2], 4, 2);
            }
        }
        if (i === 1) {
            // Pointed hat, flared robe and a crystal staff that lifts as the mage casts.
            for (let row = 0; row < 8; row++) {
                const width = 2 + row;
                const left = -7 + Math.floor(row / 2);
                dot(left, -24 + row, ink, width + 2);
                dot(left + 1, -24 + row, p[row === 7 ? 3 : 2], width);
            }
            if (state.affinity === 'smite') {
                dot(-6, -26, p[3], 11);
                dot(-7, -25, p[3]);
                dot(5, -25, p[3]);
            } else if (state.affinity === 'dark-explosion' || state.affinity === 'fireball') {
                for (const x of [-7, 4])
                    for (let j = 0; j < 5; j++) dot(x, -21 + j, p[3], 1 + Math.floor(j / 2));
            } else {
                dot(-2, -20, p[3], 2, 4);
                dot(-3, -19, p[3], 4, 2);
            }
            dot(-9, -16, ink, 18, 2);
            dot(-7, -15, p[2], 14);
            dot(-6, -6, p[1], 12, 3);
            dot(-7, -3, ink, 14, 2);
            dot(-6, -3, p[3], 12);
            const cast = victory
                ? 1
                : active
                  ? ramp(0.15, 0.52) - ramp(storm ? 1.65 : 1.05, 0.42)
                  : 0;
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
        if (move === 'sword-combo' && active)
            angle = -0.85 - 1.2 * Math.cos((time - 0.2) * 11) * dash;
        if (victory) angle = -1.42 + Math.sin(time * 7) * 0.16;
        if (block) angle = -0.98 + 0.52 * dash;
        if (move === 'double-slash' && active) angle -= 1.7 * (ramp(1, 0.11) - ramp(1.15, 0.42));
        if (weapon === 'bow') {
            for (let j = -9; j <= 9; j++) {
                dot(11 - (j * j) / 16, -9 + j, ink, 2, 1);
                dot(6 - (arrow && time < 0.96 ? 4 : 0) * (1 - Math.abs(j) / 9), -9 + j, '#93623f');
            }
        } else if (weapon === 'claw') {
            for (let j = 0; j < 3; j++)
                for (let k = 0; k < 9; k++) {
                    dot(6 + k, -6 - j * 3 - (k * k) / 15, ink, 2, 2);
                    dot(6 + k, -6 - j * 3 - (k * k) / 15, '#ffcf79');
                }
        } else {
            for (let k = 0; k < 13; k++) {
                const a = 6 + k * Math.cos(angle),
                    b = -6 + k * Math.sin(angle);
                dot(a - 1, b - 1, ink, 3, 3);
            }
            for (let k = 2; k < 13; k++)
                dot(6 + k * Math.cos(angle), -6 + k * Math.sin(angle), k < 4 ? p[3] : p[4]);
            if (weapon === 'hammer' || weapon === 'scythe') {
                ctx.save();
                ctx.translate(6, -6);
                ctx.rotate(angle);
                if (weapon === 'hammer') {
                    dot(8, -6, ink, 7, 12);
                    dot(9, -5, '#8894ac', 5, 10);
                    dot(9, -1, '#ffc862', 5, 2);
                } else {
                    for (let j = 0; j < 13; j++) {
                        dot(12 - (j * j) / 20, j - 2, ink, 3, 2);
                        dot(13 - (j * j) / 20, j - 2, '#ded3ff');
                    }
                }
                ctx.restore();
            }
        }
        dot(4, -8, ink, 4, 4);
        dot(5, -7, p[2], 2, 2);
        ctx.restore();
    }
    if (idle) {
        if (revival) drawEffect(ctx, 'resurrection', time * 1.68, pos[state.revived], 1);
        if (move === 'death') {
            const x = hp[0] ? pos[0] : pos[1];
            for (let j = 0; j < 6; j++) {
                const a = time * 3 + (j * Math.PI) / 3;
                const xx = x + 15 * Math.cos(a),
                    yy = 14 + 6 * Math.sin(a);
                dot(xx - 1, yy, '#ffcf66', 3, 1);
                dot(xx, yy - 1, '#fff3b4', 1, 3);
            }
        }
        if (move === 'spawn') for (const x of pos) drawEffect(ctx, 'respawn-beam', time, x, 1);

        return;
    }
    const target = pos[1 - attacker];
    const fx = (name, elapsed, x = target, dir = 1) => drawEffect(ctx, name, elapsed, x, dir);
    if (state.blocked && move !== 'dodge' && !block)
        fx('shield-block', time - hit + 0.08, target, attacker ? 1 : -1);
    for (let i = 0; i < 2; i++) {
        if (state.status[i]?.name === 'burn') fx('burning', time % 1.2, pos[i]);
    }
    if (ice && !state.blocked && !state.reaction) fx('frozen', time - hit, target);
    if (state.critical) drawEffect(ctx, 'crit-hit', time - hit, target, attacker ? -1 : 1);
    if (state.stun) drawEffect(ctx, 'stunned', time - hit - 0.18, target, 1);
    drawAttack();
    if (state.berserk) fx('rage', time % 1.2, pos[0]);
    if (state.manaShield) {
        ctx.save();
        ctx.globalAlpha = 1 - ramp(hit + 0.58, 0.36);
        fx('divine-shield', time - hit + 0.15, pos[1]);
        ctx.restore();
    }
    const elapsed = time - hit;
    if (state.perfect && elapsed >= 0) {
        fx('parry', elapsed, target);
        if (elapsed < 0.38) {
            for (let k = 0; k < 10; k++) {
                const t = Math.max(0, elapsed / 0.38 - k * 0.028);
                dot(
                    target + (pos[attacker] - target) * t,
                    25 - 13 * Math.sin(Math.PI * t),
                    k < 3 ? '#fff8bb' : '#69fff1',
                    k < 3 ? 3 : 1,
                    2
                );
            }
        } else fx('crit-hit', elapsed - 0.38, pos[attacker], attacker ? 1 : -1);
    }
    if (state.reaction && elapsed < 0.7) {
        const color = {
            shatter: '#99eeff',
            melt: '#ffdfbf',
            overload: '#ff984e',
            eclipse: '#d697ff',
        }[state.reaction];
        ctx.save();
        ctx.globalAlpha = 1 - elapsed / 0.7;
        for (let k = 0; k < 20; k++) {
            const a = (k * Math.PI) / 10;
            const r = 4 + elapsed * (k % 2 ? 38 : 24);
            const x = target + r * Math.cos(a);
            const y =
                state.reaction === 'melt'
                    ? 24 - elapsed * 28 + Math.sin(a) * 5
                    : 23 + r * Math.sin(a) * 0.68;
            dot(x, y, k % 3 ? color : '#fff', 2, state.reaction === 'shatter' ? 4 : 2);
        }
        ctx.restore();
    }
    if (time >= state.finishAt) {
        const loser = hp.indexOf(0);
        const age = time - state.finishAt;
        const [, effect, offset, shift] = finisher(state);
        fx(effect, age + offset, pos[loser] + shift);
    }

    function drawAttack() {
        if (arrow) {
            fx('arrow-shot', time - 0.63, 23);
            if (move === 'arrow-volley') {
                for (const offset of [-5, 5]) {
                    ctx.save();
                    ctx.translate(0, offset);
                    fx('arrow-shot', time - 0.63 - offset * 0.024, 23);
                    ctx.restore();
                }
            }
            if (move === 'frost-shot' && !state.blocked && !state.reaction)
                fx('frozen', time - hit, target);
            if ((move === 'flame-shot' || move === 'frost-shot') && time > 1.18 && time < hit) {
                dot(
                    32 + (time - 1.18) * 245,
                    25,
                    move === 'flame-shot' ? '#ff7133' : '#51c9ff',
                    6,
                    3
                );
            }
            return;
        }
        const p = [ink, '#843d43', '#d75c39', '#ffbc52', '#fff4cc'],
            dir = attacker ? -1 : 1;
        if (storm) {
            ctx.save();
            if (ice) ctx.globalAlpha = ramp(0.16, 0.24) * (1 - ramp(1.8, 0.36));
            const elapsed = {
                meteor: time - 0.38,
                'dark-explosion': time * 1.84,
                smite: time - 0.46,
                'mana-burst': time - 0.78,
                'lightning-strike': time - 0.24,
                'blizzard-vortex': time - 0.16,
            };
            drawEffect(ctx, move, elapsed[move], 30, 1);
            ctx.restore();
            return;
        }
        if (!special) {
            if (move === 'sword-combo') return fx(move, time - 0.275, 48);
            if (move === 'dash-strike') return fx(move, time - 0.78, 22);
            if (move === 'ground-pound') return fx(move, time - 0.38, 55);
            if (move === 'earth-stomp') return fx(move, time - 0.51, 44);
            if (move === 'soul-harvest') {
                fx('scythe-reap', time - 0.86, 55);
                return fx('dark-explosion', time * 1.84, 76);
            }
            if (move === 'phantom-rush') {
                fx('dagger-flurry', time - 0.42, 55);
                return fx('claw-swipe', time - 0.87, 55);
            }
            const start = block ? 1 : upper ? 0.924 : 0.84;
            const origin = block ? 56 : upper ? 61 : 55;
            drawEffect(ctx, move, time - start, origin, dir);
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
}
