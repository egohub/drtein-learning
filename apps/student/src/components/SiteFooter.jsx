import { Link } from 'react-router';
import { Logo } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';

export default function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="container-xl">
        <div className="site-footer__grid">
          <div>
            <Logo inverse />
            <p>{t('footer.tagline')}</p>
          </div>
          <nav aria-labelledby="footer-learn">
            <h2 id="footer-learn">{t('footer.learn')}</h2>
            <Link to="/courses">{t('nav.courses')}</Link>
            <Link to="/instructors">{t('footer.instructors')}</Link>
            <Link to="/#pricing">{t('nav.pricing')}</Link>
          </nav>
          <nav aria-labelledby="footer-account">
            <h2 id="footer-account">{t('footer.account')}</h2>
            <Link to="/login">{t('nav.login')}</Link>
            <Link to="/register">{t('nav.register')}</Link>
            <Link to="/#payment">{t('nav.payment')}</Link>
            <Link to="/verify">{t('verify.title')}</Link>
          </nav>
        </div>
        <p className="site-footer__note">{t('footer.disclaimer')} {t('footer.photoNote')}</p>
      </div>
    </footer>
  );
}
