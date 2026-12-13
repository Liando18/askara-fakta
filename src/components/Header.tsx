import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { hrefFor, navigate, useRoute, type RouteName } from '../lib/router';
import { applyTheme, getInitialTheme, type Theme } from '../lib/storage';
import { Logo } from './Logo';

const NAV: Array<{ name: RouteName; label: string }> = [
  { name: 'beranda', label: 'Beranda' },
  { name: 'cek', label: 'Cek fakta' },
  { name: 'tentang', label: 'Tentang' },
];

export function Header() {
  const route = useRoute();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 12);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function close() {
    setOpen(false);
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 ${
          scrolled ? 'border-b border-line bg-bg/90 backdrop-blur-md' : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="container-page flex h-16 items-center gap-3">
          <a href={hrefFor('beranda')} className="flex items-center gap-2.5 rounded-lg py-1 pr-2">
            <Logo className="h-9 w-auto" />
            <span className="font-display text-xl font-semibold tracking-tight text-ink">AskaraFakta</span>
          </a>

          <nav aria-label="Navigasi utama" className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = route.name === item.name;
              return (
                <a
                  key={item.name}
                  href={hrefFor(item.name)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active ? 'text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand-bright" aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-2">
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn btn-ghost h-11 w-11 px-0"
              aria-label={theme === 'dark' ? 'Aktifkan tema terang' : 'Aktifkan tema gelap'}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => navigate(hrefFor('cek', { alat: 'chat' }))}
              className="btn btn-primary hidden sm:inline-flex"
            >
              Mulai cek
            </button>

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn btn-ghost h-11 w-11 px-0 md:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={close}
            className="animate-fade-in absolute inset-0 bg-black/45"
          />

          <nav
            id="menu-mobile"
            aria-label="Navigasi seluler"
            className="animate-slide-in-right absolute top-0 right-0 flex h-dvh w-72 max-w-[85vw] flex-col border-l border-line bg-surface p-5 shadow-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Logo className="h-7 w-auto" />
                <span className="font-display text-lg font-semibold text-ink">AskaraFakta</span>
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="btn btn-ghost h-11 w-11 px-0"
                aria-label="Tutup menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-1">
              {NAV.map((item) => {
                const active = route.name === item.name;
                return (
                  <a
                    key={item.name}
                    href={hrefFor(item.name)}
                    onClick={close}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[48px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                      active ? 'bg-surface-2 text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                close();
                navigate(hrefFor('cek', { alat: 'chat' }));
              }}
              className="btn btn-primary mt-auto w-full"
            >
              Mulai cek
            </button>
          </nav>
        </div>
      )}
    </>
  );
}
