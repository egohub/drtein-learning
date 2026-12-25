import { Link } from 'react-router';
import { signOut } from '@drtein/data';
import { LanguageSwitcher, PageHead, SegmentedControl, setTheme, useTheme } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';

export default function SettingsPage() {
  const { t } = useI18n();
  const theme = useTheme();
  return (
    <>
      <PageHead title={t('portal.nav.settings')} />
      <ul className="settings">
        <li><div><h2>{t('common.language')}</h2></div><LanguageSwitcher /></li>
        <li><div><h2>{t('settings.theme')}</h2></div><SegmentedControl size="sm" label={t('settings.theme')} value={theme} onChange={setTheme} options={['light', 'dark'].map((value) => ({ value, label: t(`settings.${value}`) }))} /></li>
        <li><div><h2>{t('auth.password')}</h2><p>{t('settings.passwordNote')}</p></div><Link to="/forgot-password" className="btn btn-outline-primary">{t('settings.change')}</Link></li>
        <li><div><h2>{t('portal.logout')}</h2></div><button type="button" className="btn btn-outline-primary" onClick={signOut}>{t('portal.logout')}</button></li>
      </ul>
    </>
  );
}
