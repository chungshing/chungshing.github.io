// The lower 40 rows are the stage. Keep scenery below the HUD.
const palettes = {
    dusk: ['#493863', '#ee9871', '#845472', '#453451', '#cb8691'],
    snow: ['#204155', '#8ab9c5', '#52718c', '#253c56', '#d1eff6'],
    ruins: ['#50273f', '#ef7840', '#9c4544', '#45253b', '#ff995c'],
    castle: ['#202348', '#796fba', '#484777', '#29294f', '#9585bd'],
};

export function drawArena(ctx, dot, { arena, elapsed }) {
    const [sky, horizon, far, near, edge] = palettes[arena];
    const gradient = ctx.createLinearGradient(0, -4, 0, 33);
    gradient.addColorStop(0, '#241f32');
    gradient.addColorStop(0.35, sky);
    gradient.addColorStop(1, horizon);
    dot(0, -4, gradient, 112, 44);
    const disc = (x, y, r, color) => {
        for (let dy = -r; dy <= r; dy++) {
            const dx = Math.round(Math.sqrt(r * r - dy * dy));
            dot(x - dx, y + dy, color, 2 * dx + 1);
        }
    };
    if (arena === 'castle' || arena === 'dusk') {
        for (let i = 0; i < 17; i++) dot((i * 43) % 112, (i * 11) % 17, '#ffe4b5');
        if (arena === 'castle') disc(72, 10, 7, '#fff2da');
        else {
            disc(39, 17, 8, '#ffc886');
            for (let j = 0; j < 3; j++) dot(30, 17 + 3 * j, '#dc8574', 18);
        }
    }
    for (let x = 0; x < 112; x += 2) {
        const ridge = Math.round(23 + 4 * Math.sin(x * 0.17) + 2 * Math.cos(x * 0.34));
        dot(x, ridge, far, 2, 36 - ridge);
        const hill = Math.round(30 + 3 * Math.cos(x * 0.13));
        dot(x, hill, near, 2, 36 - hill);
    }
    if (arena === 'snow') {
        for (const [x, y] of [
            [4, 7],
            [14, 15],
            [30, 19],
            [47, 11],
            [57, 18],
            [72, 15],
            [97, 14],
            [108, 6],
        ]) {
            dot(x, y, near, 1, 36 - y);
            for (let tier = 0; tier < 3; tier++) {
                for (let j = 0; j < 6; j++) {
                    const w = Math.floor(j * 0.8) + tier;
                    dot(x - w, y + tier * 5 + j, j < 2 ? '#a1c5d4' : near, 2 * w + 1);
                }
            }
        }
    } else if (arena === 'castle') {
        for (const [x, y] of [
            [30, 21],
            [42, 14],
            [51, 8],
            [60, 16],
            [82, 23],
        ]) {
            dot(x - 4, y, near, 9, 33 - y);
            for (let j = 0; j < 7; j++)
                dot(x - Math.floor(j * 0.8), y - 7 + j, near, 1 + 2 * Math.floor(j * 0.8));
            dot(x - 1, y + 2, '#f9be7c', 2, 3);
            if (x === 51) dot(x + 1, y - 7, '#d4758f', 5, 2);
        }
        dot(27, 25, near, 40, 7);
        for (let j = 27; j < 67; j += 5) dot(j, 23, near, 3, 2);
    } else if (arena === 'ruins') {
        for (let j = 0; j < 18; j++) {
            dot(55 - j, 10 + j, far, 10 + j * 2);
            dot(58 + Math.sin(j * 0.6) * 2, 10 + j, edge, 2);
        }
        for (const x of [4, 31, 78, 101]) {
            const y = x === 4 || x === 101 ? 5 : 17;
            dot(x, y, near, 6, 34 - y);
            dot(x - 2, y, near, 10, 3);
            dot(x + 1, y + 4, '#653046', 1, 27 - y);
        }
        dot(2, 5, near, 17, 3);
        dot(94, 5, near, 15, 3);
    } else {
        for (const x of [7, 19, 68, 96]) dot(x, 7 + (x % 9), '#bc7282', 11, 1);
    }
    const rising = arena === 'ruins';
    for (let i = 0; i < (arena === 'snow' ? 24 : 10); i++) {
        const t = elapsed * (3 + (i % 4));
        const y = (i * 13 + t) % 35;
        dot(
            (i * 41 + 4 * Math.sin(i + t * 0.3) + 112) % 112,
            rising ? 35 - y : y,
            rising ? '#ffbd63' : arena === 'snow' ? '#daf4ff' : '#ffe5b688'
        );
    }
    dot(0, 36, edge, 112);
    dot(0, 37, near, 112, 3);
}
