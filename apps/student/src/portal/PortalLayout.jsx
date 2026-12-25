import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router';
import { Award, BookOpen, CircleUserRound, ClipboardCheck, ClipboardList, CloudOff, GraduationCap, House, Lock, LogOut, Menu, ReceiptText, Settings } from 'lucide-react';
import { signOut, useStudent } from '@drtein/data';
import { Dialog, LanguageSwitcher, Logo, StatusMessage, ThemeToggle, useRequest } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { loadPortal } from '../services/studentService.js';

const PAGES = [
  { page: 'dashboard', icon: House, tab: true },
  { page: 'my-courses', icon: GraduationCap, tab: true },
  { page: 'exams', icon: ClipboardList, tab: true },
  { page: 'results', icon: ClipboardCheck },
  { page: 'ebooks', icon: BookOpen },
  { page: 'certificates', icon: Award, tab: true },
  { page: 'orders', icon: ReceiptText },
  { page: 'profile', icon: CircleUserRound },
  { page: 'settings', icon: Settings },
];

function PortalNav({ onNavigate }) {
  const { t } = useI18n();
  return (
    <>
      <nav className="portal-nav" aria-label={t('portal.menu')}>
        {PAGES.map(({ page, icon: Icon }) => (
          <NavLink key={page} to={`/learn/${page}`} onClick={onNavigate}><Icon size={20} aria-hidden="true" />{t(`portal.nav.${page}`)}</NavLink>
        ))}
      </nav>
      <div className="portal-nav portal-nav--end">
        <Link to="/courses" onClick={onNavigate}>{t('hero.browse')}</Link>
        <button type="button" onClick={signOut}><LogOut size={20} aria-hidden="true" />{t('portal.logout')}</button>
      </div>
    </>
  );
}

export default function PortalLayout() {
  const { t } = useI18n();
  const session = useStudent((s) => s.session);
  const { pathname } = useLocation();
  if (session === undefined) return <div className="portal__loading" role="status" aria-label={t('portal.loading')}><span /><span /><span /></div>;
  return session ? <Portal /> : <Navigate to="/login" replace state={{ from: pathname }} />;
}

function Portal() {
  const { t } = useI18n();
  const suspended = useStudent((s) => s.suspended);
  const { status, retry } = useRequest(loadPortal);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="portal">
      <header className="site-header portal__header">
        <div className="portal__bar">
          <Link to="/learn/dashboard" className="site-header__logo"><Logo /></Link>
          <div className="site-header__actions">
            <LanguageSwitcher />
            <ThemeToggle toDarkLabel={t('common.toDark')} toLightLabel={t('common.toLight')} />
          </div>
        </div>
      </header>
      <aside className="portal__side"><PortalNav /></aside>
      <main id="main" tabIndex={-1} className="portal__main">
        {status === 'loading' && <div className="portal__loading" role="status" aria-label={t('portal.loading')}><span /><span /><span /></div>}
        {status === 'error' && <StatusMessage role="alert" icon={CloudOff} title={t('portal.errorTitle')} body={t('courses.errorBody')} actionLabel={t('common.retry')} onAction={retry} />}
        {status === 'ready' && (suspended ? <StatusMessage icon={Lock} title={t('portal.suspended')} body={t('portal.suspendedBody')} /> : <Outlet />)}
      </main>
      <nav className="portal__tabs" aria-label={t('portal.quickMenu')}>
        {PAGES.filter((p) => p.tab).map(({ page, icon: Icon }) => (
          <NavLink key={page} to={`/learn/${page}`}><Icon size={22} aria-hidden="true" />{t(`portal.tabs.${page}`)}</NavLink>
        ))}
        <button type="button" onClick={() => setOpen(true)}><Menu size={22} aria-hidden="true" />{t('portal.more')}</button>
      </nav>
      <Dialog open={open} onClose={close} variant="drawer" labelledBy="portal-menu-title" closeLabel={t('common.close')}>
        <div className="portal__drawer">
          <h2 id="portal-menu-title" className="visually-hidden">{t('portal.menu')}</h2>
          <PortalNav onNavigate={close} />
        </div>
      </Dialog>
    </div>
  );
}
