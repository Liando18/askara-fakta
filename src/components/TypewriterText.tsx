import { useEffect, useState } from 'react';

interface TypewriterTextProps {
  /** Frasa yang diketik bergantian, urut dari pertama. */
  phrases: string[];
  /** Frasa yang dipakai sebagai teks alternatif dan saat animasi dimatikan. */
  staticPhrase?: string;
  className?: string;
  /** Jeda antar huruf dalam milidetik. */
  speed?: number;
  /** Lama frasa ditahan sebelum dihapus. */
  hold?: number;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

type Phase = 'typing' | 'holding' | 'deleting';

/**
 * Teks yang diketik huruf demi huruf, lalu ditahan, dihapus, dan diganti frasa berikutnya.
 * Tinggi baris dijaga oleh salinan tak terlihat dari semua frasa, sehingga halaman tidak bergeser.
 */
export function TypewriterText({ phrases, staticPhrase, className, speed = 55, hold = 2200 }: TypewriterTextProps) {
  const fallback = staticPhrase ?? phrases[0];
  const [reduced] = useState(prefersReducedMotion);
  const [index, setIndex] = useState(() => (reduced ? Math.max(0, phrases.indexOf(fallback)) : 0));
  const [count, setCount] = useState(() => (reduced ? fallback.length : 0));
  const [phase, setPhase] = useState<Phase>('typing');

  useEffect(() => {
    if (reduced) return;

    const phrase = phrases[index];
    let id = 0;

    if (phase === 'typing') {
      id = window.setTimeout(() => {
        if (count < phrase.length) setCount(count + 1);
        else setPhase('holding');
      }, speed);
    } else if (phase === 'holding') {
      id = window.setTimeout(() => setPhase('deleting'), hold);
    } else {
      id = window.setTimeout(() => {
        if (count > 0) setCount(count - 1);
        else {
          setIndex((index + 1) % phrases.length);
          setPhase('typing');
        }
      }, speed / 2);
    }

    return () => window.clearTimeout(id);
  }, [phase, count, index, phrases, speed, hold, reduced]);

  const visible = phrases[index].slice(0, count);
  const caretVisible = !reduced && (phase === 'typing' || phase === 'holding');

  return (
    <span className="grid">
      <span className="sr-only">{fallback}</span>
      {phrases.map((phrase) => (
        <span key={phrase} aria-hidden="true" className="invisible col-start-1 row-start-1">
          {phrase}
          {/* Kursor semu supaya tinggi baris semua sel sama dengan sel yang sedang diketik. */}
          <span className="ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] align-baseline" />
        </span>
      ))}
      <span aria-hidden="true" className={`col-start-1 row-start-1 ${className ?? ''}`}>
        {visible}
        {!reduced && (
          <span
            className={`ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] bg-brand align-baseline transition-opacity duration-300 ${
              caretVisible ? 'animate-caret' : 'opacity-0'
            }`}
          />
        )}
      </span>
    </span>
  );
}
