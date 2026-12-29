// Keep responsive preloads and the rendered images on the same candidates.
export const coderSrcSet =
    '/coder-240.webp 240w, /coder-480.webp 480w, /coder-680.webp 680w, /coder.webp 800w';
export const coderSizes =
    '(max-width: 599px) calc(100vw - 74px), (max-width: 900px) calc(50vw - 74px), 234px';

export const portraitSizes =
    '(max-width: 760px) calc(50vw - 39px), (max-width: 1080px) calc(22.5vw - 35px), 208px';
export function portraitSrcSet(filename) {
    const stem = filename.replace(/\.webp$/, '');
    return [216, 320, 640].map((width) => `/${stem}-${width}.webp ${width}w`).join(', ');
}
