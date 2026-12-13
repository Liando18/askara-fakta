import { useEffect } from 'react';
import { warmUp } from './services/openrouter';
import { AboutView } from './components/AboutView';
import { Backdrop } from './components/Backdrop';
import { CekView } from './components/CekView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { useRoute, type RouteName } from './lib/router';

const TITLES: Record<RouteName, string> = {
  beranda: 'AskaraFakta — Cek fakta, gambar, dan link sebelum menyebarkan',
  cek: 'Cek fakta — AskaraFakta',
  tentang: 'Tentang aplikasi — AskaraFakta',
};

export default function App() {
  const route = useRoute();

  useEffect(() => {
    warmUp();
  }, []);

  useEffect(() => {
    document.title = TITLES[route.name];
  }, [route.name]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.name]);

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <Backdrop />
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-on-brand"
      >
        Lewati ke konten utama
      </a>

      <Header />

      <main id="konten" className="flex-1">
        {route.name === 'beranda' && <HomeView />}
        {route.name === 'cek' && <CekView />}
        {route.name === 'tentang' && <AboutView />}
      </main>

      <Footer />
    </div>
  );
}
