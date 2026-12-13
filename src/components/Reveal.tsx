import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Jeda sebelum animasi dimulai, dalam milidetik. */
  delay?: number;
  /** Jarak geser awal dalam piksel. */
  y?: number;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useReveal<T extends HTMLElement>(delay: number, y: number) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(() => prefersReducedMotion() || !('IntersectionObserver' in window));

  useEffect(() => {
    const element = ref.current;
    if (!element || visible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  const style = {
    '--reveal-delay': `${delay}ms`,
    '--reveal-y': `${y}px`,
  } as CSSProperties;

  return { ref, visible, style };
}

/**
 * Menampilkan elemen saat masuk ke layar dengan IntersectionObserver dan transisi CSS.
 * Tanpa pustaka animasi: hanya opacity dan transform yang dianimasikan, dan berhenti setelah tampil sekali.
 */
export function Reveal({ children, className, delay = 0, y = 18 }: RevealProps) {
  const { ref, visible, style } = useReveal<HTMLDivElement>(delay, y);
  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className ?? ''}`.trim()} style={style}>
      {children}
    </div>
  );
}

export function RevealItem({ children, className, delay = 0, y = 18 }: RevealProps) {
  const { ref, visible, style } = useReveal<HTMLLIElement>(delay, y);
  return (
    <li ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className ?? ''}`.trim()} style={style}>
      {children}
    </li>
  );
}
