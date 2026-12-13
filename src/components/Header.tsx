import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { hrefFor, navigate, useRoute, type RouteName } from '../lib/router';
import { applyTheme, getInitialTheme, type Theme } from '../lib/storage';

const NAV: Array<{ name: RouteName; label: string }> = [
  { name: 'beranda', label: 'Beranda' },
  { name: 'cek', label: 'Cek fakta' },
  { name: 'tentang', label: 'Tentang' },
];

export function Header() {
  const route = useRoute();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-3">
        <a href={hrefFor('beranda')} className="flex items-center gap-2.5 rounded-lg py-1 pr-2">
          <img src="/logo-mark.png" alt="" width={48} height={37} className="h-9 w-auto" />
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
                {active && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand-bright" aria-hidden="true" />}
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
            onClick={() => setOpen((value) => !value)}
            className="btn btn-ghost h-11 w-11 px-0 md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navigasi seluler" className="border-t border-line bg-surface md:hidden">
          <div className="container-page flex flex-col py-3">
            {NAV.map((item) => {
              const active = route.name === item.name;
              return (
                <a
                  key={item.name}
                  href={hrefFor(item.name)}
                  onClick={() => setOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium ${
                    active ? 'bg-surface-2 text-ink' : 'text-ink-2'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(hrefFor('cek', { alat: 'chat' }));
              }}
              className="btn btn-primary mt-2 w-full"
            >
              Mulai cek
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
