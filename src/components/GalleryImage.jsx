import { useLayoutEffect, useRef, useState } from 'react';

// Mount a new instance for each image so loading and error states never carry
// over to the next slide. Check complete as well for images already in cache.
export default function GalleryImage({ src, alt, className, ...stageProps }) {
    const image = useRef(null);
    const [state, setState] = useState('loading');

    useLayoutEffect(() => {
        if (image.current.complete) {
            setState(image.current.naturalWidth ? 'ready' : 'error');
        }
    }, []);

    return (
        <div className='gallery-image-stage' {...stageProps}>
            <img
                ref={image}
                src={src}
                alt={alt}
                className={className}
                draggable={false}
                data-gallery-state={state}
                onLoad={() => setState('ready')}
                onError={() => setState('error')}
            />
            {state !== 'ready' && (
                <span className='gallery-image-status' role='status'>
                    {state === 'loading' ? 'Loading image…' : 'Image unavailable'}
                </span>
            )}
        </div>
    );
}
