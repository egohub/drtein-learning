import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { useI18n } from '@drtein/i18n';
import AdminLayout from './components/AdminLayout.jsx';
import Toast from './components/Toast.jsx';
import { CategoriesPage, CategoryEditPage, TopicEditPage } from './pages/CategoryPages.jsx';
import CertificatesPage from './pages/CertificatesPage.jsx';
import { CouponEditPage, CouponsPage } from './pages/CouponPages.jsx';
import { CourseEditPage, CoursesPage } from './pages/CoursePages.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import { EbookEditPage, EbooksPage } from './pages/EbookPages.jsx';
import { ExamEditPage, ExamsPage } from './pages/ExamPages.jsx';
import { InstructorEditPage, InstructorsPage } from './pages/InstructorPages.jsx';
import LessonsPage from './pages/LessonsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import LogPage from './pages/LogPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OrderPage from './pages/OrderPage.jsx';
import { OrdersPage, PaymentsPage } from './pages/OrdersPage.jsx';
import { QuestionEditPage, QuestionsPage } from './pages/QuestionPages.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { StaffEditPage, StaffPage } from './pages/StaffPages.jsx';
import { StudentPage, StudentsPage } from './pages/StudentPages.jsx';
import SubscriptionsPage from './pages/SubscriptionsPage.jsx';

export default function App() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>{t('common.skip')}</a>
      <p className="sample-notice">{t('sampleNotice')}</p>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AdminLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/coupons" element={<CouponsPage />} />
          <Route path="/coupons/:id" element={<CouponEditPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:id" element={<CourseEditPage />} />
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="/ebooks" element={<EbooksPage />} />
          <Route path="/ebooks/:id" element={<EbookEditPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/categories/topics/:id" element={<TopicEditPage />} />
          <Route path="/categories/:id" element={<CategoryEditPage />} />
          <Route path="/instructors" element={<InstructorsPage />} />
          <Route path="/instructors/:id" element={<InstructorEditPage />} />
          <Route path="/questions" element={<QuestionsPage />} />
          <Route path="/questions/:id" element={<QuestionEditPage />} />
          <Route path="/exams" element={<ExamsPage />} />
          <Route path="/exams/:id" element={<ExamEditPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/students/:id" element={<StudentPage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/log" element={<LogPage />} />
          <Route path="/staff" element={<StaffPage />} />
          <Route path="/staff/:id" element={<StaffEditPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <Toast />
    </>
  );
}
