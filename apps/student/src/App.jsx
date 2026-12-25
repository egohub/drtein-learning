import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { useI18n } from '@drtein/i18n';
import SiteHeader from './components/SiteHeader.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import HomePage from './pages/HomePage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import CoursePage from './pages/CoursePage.jsx';
import InstructorsPage from './pages/InstructorsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import UpcomingPage from './pages/UpcomingPage.jsx';
import { PLANNED_ROUTES } from './routes.js';

function useScrollToLocation() {
  const { pathname, hash, key, state } = useLocation();
  const keepScroll = Boolean(state?.keepScroll);
  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) {
      if (!hash && !keepScroll) window.scrollTo({ top: 0, behavior: 'instant' });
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
  }, [pathname, hash, key, keepScroll]);
}

export default function App() {
  const { t } = useI18n();
  useScrollToLocation();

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
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="/instructors" element={<InstructorsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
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
