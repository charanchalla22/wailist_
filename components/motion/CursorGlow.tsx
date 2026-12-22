'use client';

import { useEffect, useRef } from 'react';

/** Soft colour that follows the mouse. Hidden on touch screens and never blocks clicks. */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      el.style.translate = `${e.clientX}px ${e.clientY}px`;
      el.style.opacity = '1';
    };
    const hide = () => {
      el.style.opacity = '0';
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="cursor-glow" />;
}
