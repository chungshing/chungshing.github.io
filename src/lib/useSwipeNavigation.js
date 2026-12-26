import { useRef } from 'react';

export default function useSwipeNavigation(enabled, onNavigate) {
    const swipe = useRef(null);

    return {
        'data-swipeable': enabled || undefined,
        onPointerDown(event) {
            if (!enabled || event.pointerType !== 'touch' || !event.isPrimary) return;
            swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
        },
        onPointerUp(event) {
            const start = swipe.current;
            if (start?.id !== event.pointerId) return;
            swipe.current = null;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (enabled && Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                onNavigate(dx < 0 ? 1 : -1);
            }
        },
        onLostPointerCapture(event) {
            if (swipe.current?.id === event.pointerId) swipe.current = null;
        },
    };
}
