import { useLayoutEffect, useRef } from 'react';

// Both navigation rows can change size after fonts load or the viewport rotates.
export default function ActiveMarker({ active, className }) {
    const ref = useRef(null);

    useLayoutEffect(() => {
        const marker = ref.current;
        const group = marker.parentElement;
        const button = group.querySelector('[aria-current="location"], [aria-pressed="true"]');
        const align = () => {
            marker.style.setProperty('--marker-x', button.offsetLeft + 'px');
            marker.style.setProperty('--marker-y', button.offsetTop + 'px');
            marker.style.setProperty('--marker-width', button.offsetWidth + 'px');
        };
        align();
        const observer = new ResizeObserver(align);
        observer.observe(group);
        for (const item of group.children) {
            if (item !== marker) observer.observe(item);
        }
        return () => observer.disconnect();
    }, [active]);

    return <span ref={ref} className={className} aria-hidden='true' />;
}
