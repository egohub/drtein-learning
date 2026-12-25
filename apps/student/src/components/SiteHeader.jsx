import { useState } from 'react';
import { Link } from 'react-router';
import { Menu } from 'lucide-react';
import { Dialog, Logo, ThemeToggle } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { useDemo } from '../services/demoStore.js';
import LanguageSwitcher from './LanguageSwitcher.jsx';

const LINKS = [
  { to: '/courses', label: 'nav.courses' },
  ...['lesson', 'pricing', 'payment', 'faq'].map((id) => ({ to: `/#${id}`, label: `nav.${id}` })),
];

export default function SiteHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const signedIn = useDemo((s) => s.session);
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="container-xl site-header__bar">
        <Link to="/" className="site-header__logo"><Logo /></Link>
        <nav className="site-nav" aria-label={t('nav.label')}>
          {LINKS.map(({ to, label }) => <Link key={to} to={to}>{t(label)}</Link>)}
        </nav>
        <div className="site-header__actions">
          <LanguageSwitcher />
          <ThemeToggle toDarkLabel={t('common.toDark')} toLightLabel={t('common.toLight')} />
          {signedIn
            ? <Link to="/learn/dashboard" className="site-header__login">{t('nav.portal')}</Link>
            : (
              <>
                <Link to="/login" className="site-header__login">{t('nav.login')}</Link>
                <Link to="/register" className="btn btn-primary site-header__register">{t('nav.register')}</Link>
              </>
            )}
          <button type="button" className="dt-icon-button site-header__menu" onClick={() => setOpen(true)} aria-label={t('nav.menu')}>
            <Menu size={24} aria-hidden="true" />
          </button>
        </div>
      </div>
      <Dialog open={open} onClose={close} variant="drawer" labelledBy="menu-title" closeLabel={t('common.close')}>
        <div className="drawer">
          <h2 id="menu-title" className="visually-hidden">{t('nav.label')}</h2>
          <nav aria-label={t('nav.label')}>
            {LINKS.map(({ to, label }) => <Link key={to} to={to} onClick={close}>{t(label)}</Link>)}
            <Link to="/instructors" onClick={close}>{t('footer.instructors')}</Link>
          </nav>
          {signedIn
            ? <Link to="/learn/dashboard" className="btn btn-primary" onClick={close}>{t('nav.portal')}</Link>
            : (
              <>
                <Link to="/register" className="btn btn-primary" onClick={close}>{t('nav.register')}</Link>
                <Link to="/login" className="btn btn-outline-primary" onClick={close}>{t('nav.login')}</Link>
              </>
            )}
        </div>
      </Dialog>
    </header>
  );
}
