import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { useStudent } from '@drtein/data';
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
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import VerifyPage from './pages/VerifyPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PortalLayout from './portal/PortalLayout.jsx';
import DashboardPage from './portal/DashboardPage.jsx';
import MyCoursesPage from './portal/MyCoursesPage.jsx';
import MyCoursePage from './portal/MyCoursePage.jsx';
import LessonPage from './portal/LessonPage.jsx';
import ExamsPage from './portal/ExamsPage.jsx';
import ExamPage from './portal/ExamPage.jsx';
import ResultsPage from './portal/ResultsPage.jsx';
import ResultPage from './portal/ResultPage.jsx';
import EbooksPage from './portal/EbooksPage.jsx';
import EbookPage from './portal/EbookPage.jsx';
import CertificatesPage from './portal/CertificatesPage.jsx';
import CertificatePage from './portal/CertificatePage.jsx';
import OrdersPage from './portal/OrdersPage.jsx';
import NewOrderPage from './portal/NewOrderPage.jsx';
import OrderPage from './portal/OrderPage.jsx';
import ProfilePage from './portal/ProfilePage.jsx';
import SettingsPage from './portal/SettingsPage.jsx';
import SubscribePage from './portal/SubscribePage.jsx';
import { loadPortal } from './services/studentService.js';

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

const REFRESH_AFTER = 15000;
/** Loads the student's rows on signing in, and again when they come back to the page, so an approval shows. */
function useFreshStudent() {
  const session = useStudent((s) => s.session);
  useEffect(() => {
    if (!session) return undefined;
    let last = Date.now();
    const refresh = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < REFRESH_AFTER) return;
      last = Date.now();
      loadPortal().catch(() => {}); // What is on screen stays. The portal has its own first load and error.
    };
    loadPortal().catch(() => {});
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [session]);
}

function SiteLayout() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <SiteFooter />
    </>
  );
}

export default function App() {
  const { t } = useI18n();
  useScrollToLocation();
  useFreshStudent();

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>
        {t('common.skip')}
      </a>
      <p className="sample-notice">{t('sampleNotice')}</p>
      <Routes>
        <Route path="/learn" element={<PortalLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="my-courses" element={<MyCoursesPage />} />
          <Route path="course/:id" element={<MyCoursePage />} />
          <Route path="lesson/:id" element={<LessonPage />} />
          <Route path="exams" element={<ExamsPage />} />
          <Route path="exams/:id" element={<ExamPage />} />
          <Route path="results" element={<ResultsPage />} />
          <Route path="results/:id" element={<ResultPage />} />
          <Route path="ebooks" element={<EbooksPage />} />
          <Route path="ebooks/:id" element={<EbookPage />} />
          <Route path="certificates" element={<CertificatesPage />} />
          <Route path="certificates/:number" element={<CertificatePage />} />
          <Route path="subscribe" element={<SubscribePage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/new/:courseId" element={<NewOrderPage />} />
          <Route path="orders/:id" element={<OrderPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="/instructors" element={<InstructorsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
