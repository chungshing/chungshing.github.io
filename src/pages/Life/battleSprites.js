// Transparent sheets from patch-gg/pixelfx 5294518, rendered at 24 fps without actors.
// Each entry stores frame dimensions, pivot and frame count. See public/pixelfx/LICENSE.txt.
const sheets = {
    resurrection: [48, 40, 24, 35, 116, 1],
    'divine-shield': [44, 42, 22, 34, 58, 1.24],
    rage: [40, 40, 20, 35, 29, 1.4],
    'sword-combo': [88, 50, 24, 43, 65, 1.15],
    'dash-strike': [124, 52, 22, 45, 56, 1.1],
    'ground-pound': [76, 51, 38, 42, 65, 1.1],
    'earth-stomp': [97, 48, 17, 43, 65, 1.2],
    'arrow-shot': [300, 74, 38, 66, 47, 2.72],
    'shield-block': [74, 52, 20, 44, 27, 1.6],
    'spin-slash': [104, 52, 52, 42, 20, 1.5],
    'dagger-flurry': [74, 52, 18, 43, 24, 1.5],
    'heavy-cleave': [104, 58, 34, 48, 47, 1.5],
    burning: [72, 80, 36, 70, 29, 2.6],
    frozen: [72, 64, 36, 54, 48, 2],
    meteor: [68, 58, 38, 52, 65, 1.5],
    'scythe-reap': [92, 58, 42, 49, 51, 1.5],
    'hammer-smash': [104, 56, 40, 46, 49, 1.5],
    'claw-swipe': [64, 48, 18, 42, 23, 1.5],
    'dark-explosion': [56, 50, 28, 41, 92, 1.2],
    smite: [75, 59, 37, 49, 68, 1.4],
    'mana-burst': [70, 50, 35, 41, 44, 1.25],
    stunned: [60, 64, 30, 56, 48, 2],
    poof: [112, 92, 56, 80, 39, 2.5],
    'respawn-beam': [43, 50, 21, 45, 61, 1.3],
    'crit-hit': [108, 68, 42, 53, 23, 1.7],
    'lightning-strike': [60, 66, 30, 57, 73, 1.6],
    'blizzard-vortex': [64, 58, 32, 51, 48, 1.6],
    'double-slash': [164, 108, 44, 92, 20],
    uppercut: [132, 128, 48, 110, 21],
    parry: [200, 112, 100, 96, 25],
};
// Request a sheet during the wind-up, even if its first visible frame is still ahead.
const images = new Map();
export function loadSprite(move) {
    if (!images.has(move)) {
        const image = new Image();
        image.src = '/pixelfx/' + move + '.webp';
        images.set(move, image);
    }
    return images.get(move);
}

export function drawEffect(ctx, move, elapsed, x, dir) {
    const image = loadSprite(move);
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
