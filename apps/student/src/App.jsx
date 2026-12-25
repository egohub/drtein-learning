import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { useI18n } from '@drtein/i18n';
import SiteHeader from './components/SiteHeader.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import HomePage from './pages/HomePage.jsx';
import UpcomingPage from './pages/UpcomingPage.jsx';
import { PLANNED_ROUTES } from './routes.js';

function useScrollToLocation() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) {
      if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
      return undefined;
    }
    target.scrollIntoView();

    // Courses that finish loading push the target down. Follow it until the visitor takes over.
    const observer = new ResizeObserver(() => target.scrollIntoView());
    observer.observe(document.getElementById('main'));
    const stop = () => observer.disconnect();
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    inputs.forEach((type) => window.addEventListener(type, stop, { once: true, passive: true }));
    const timer = setTimeout(stop, 6000);
    return () => {
      stop();
      clearTimeout(timer);
      inputs.forEach((type) => window.removeEventListener(type, stop));
    };
  }, [pathname, hash, key]);
}

export default function App() {
  const { t } = useI18n();
  useScrollToLocation();
  useEffect(() => {
    document.title = t('meta.title');
  }, [t]);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>
        {t('common.skip')}
      </a>
      <p className="sample-notice">{t('sampleNotice')}</p>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          {PLANNED_ROUTES.map(({ path, label }) => (
            <Route key={path} path={path} element={<UpcomingPage label={label} />} />
          ))}
          <Route path="*" element={<UpcomingPage />} />
        </Routes>
      </main>
      <SiteFooter />
    </>
  );
}
