import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router';
import { Award, BookOpen, ChartColumn, ClipboardList, CloudOff, ExternalLink, FileQuestion, GraduationCap, History, House, ListVideo, Lock, LogOut, Menu, ReceiptText, Repeat, Settings, ShieldCheck, Tags, TicketPercent, UserRound, Users, Wallet } from 'lucide-react';
import { respond } from '@drtein/demo';
import { Dialog, LanguageSwitcher, Logo, StatusMessage, ThemeToggle, useRequest } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { PAGES } from '../pages.js';
import { signOut, useCan, useUser } from '../services/adminStore.js';
import { usePeople } from '../services/peopleService.js';

const ICONS = {
  '': House, payments: Wallet, orders: ReceiptText, subscriptions: Repeat, coupons: TicketPercent, courses: GraduationCap, lessons: ListVideo,
  ebooks: BookOpen, categories: Tags, instructors: UserRound, questions: FileQuestion, exams: ClipboardList, students: Users, certificates: Award,
  reports: ChartColumn, log: History, staff: ShieldCheck, settings: Settings,
};
/** The first four of these that the role can open become the phone's tab bar. */
const TAB_ORDER = ['', 'payments', 'courses', 'students', 'questions', 'certificates', 'orders', 'lessons', 'reports'];
const GROUPS = ['home', 'sales', 'teaching', 'exams', 'people', 'manage'];
const STUDENT_SITE = import.meta.env.BASE_URL.replace(/admin\/$/, '');

function PageLink({ page, short, waiting, onClick }) {
  const { t } = useI18n();
  const Icon = ICONS[page];
  return (
    <NavLink to={`/${page}`} end={!page} onClick={onClick}>
      <Icon size={short ? 22 : 20} aria-hidden="true" />
      {t(`${short ? 'tabs' : 'nav'}.${page || 'dashboard'}`)}
      {page === 'payments' && waiting > 0 && <span className="count" aria-label={t('payments.waiting', { count: waiting })}>{waiting}</span>}
    </NavLink>
  );
}

function AdminNav({ pages, waiting, onNavigate }) {
  const { t } = useI18n();
  return (
    <>
      <nav aria-label={t('layout.menu')}>
        {GROUPS.map((group) => {
          const items = pages.filter((p) => p.group === group);
          return items.length > 0 && (
            <div key={group} className="portal-nav admin-nav__group">
              {group !== 'home' && <p>{t(`groups.${group}`)}</p>}
              {items.map(({ page }) => <PageLink key={page} page={page} waiting={waiting} onClick={onNavigate} />)}
            </div>
          );
        })}
      </nav>
      <div className="portal-nav portal-nav--end">
        <a href={STUDENT_SITE} target="_blank" rel="noopener"><ExternalLink size={20} aria-hidden="true" />{t('layout.studentSite')}</a>
        <button type="button" onClick={signOut}><LogOut size={20} aria-hidden="true" />{t('layout.logout')}</button>
      </div>
    </>
  );
}

export default function AdminLayout() {
  const { t } = useI18n();
  const user = useUser();
  const can = useCan();
  const { pathname } = useLocation();
  const { status, retry } = useRequest(respond);
  const { orders } = usePeople();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />;

  const pages = PAGES.filter((p) => can(p.needs));
  const tabs = TAB_ORDER.filter((page) => pages.some((p) => p.page === page)).slice(0, 4);
  const waiting = orders.filter((o) => o.status === 'checking').length;
  const area = PAGES.find((p) => p.page === pathname.split('/')[1]);
  const allowed = !area || can(area.needs);

  return (
    <div className="portal">
      <header className="site-header portal__header">
        <div className="portal__bar">
          <Link to="/" className="site-header__logo admin-logo"><Logo /><span>{t('layout.admin')}</span></Link>
          <div className="site-header__actions">
            <span className="admin-user">{user.name}<small>{t(`roles.${user.role}`)}</small></span>
            <LanguageSwitcher />
            <ThemeToggle toDarkLabel={t('common.toDark')} toLightLabel={t('common.toLight')} />
          </div>
        </div>
      </header>
      <aside className="portal__side"><AdminNav pages={pages} waiting={waiting} /></aside>
      <main id="main" tabIndex={-1} className="portal__main">
        {status === 'loading' && <div className="portal__loading" role="status" aria-label={t('common.loading')}><span /><span /><span /></div>}
        {status === 'error' && <StatusMessage role="alert" icon={CloudOff} title={t('common.loadFailed')} body={t('common.loadFailedBody')} actionLabel={t('common.retry')} onAction={retry} />}
        {status === 'ready' && (allowed ? <Outlet /> : <StatusMessage icon={Lock} title={t('layout.noAccess')} body={t('layout.noAccessBody', { role: t(`roles.${user.role}`) })} />)}
      </main>
      <nav className="portal__tabs" aria-label={t('layout.quickMenu')} style={{ gridTemplateColumns: `repeat(${tabs.length + 1}, minmax(0, 1fr))` }}>
        {tabs.map((page) => <PageLink key={page} page={page} short waiting={waiting} />)}
        <button type="button" onClick={() => setOpen(true)}><Menu size={22} aria-hidden="true" />{t('layout.more')}</button>
      </nav>
      <Dialog open={open} onClose={close} variant="drawer" labelledBy="menu-title" closeLabel={t('common.close')}>
        <div className="portal__drawer">
          <h2 id="menu-title" className="visually-hidden">{t('layout.menu')}</h2>
          <AdminNav pages={pages} waiting={waiting} onNavigate={close} />
        </div>
      </Dialog>
    </div>
  );
}
