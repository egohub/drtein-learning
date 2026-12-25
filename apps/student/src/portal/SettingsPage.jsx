import { useState } from 'react';
import { Link } from 'react-router';
import { Dialog, SegmentedControl, setTheme, useTheme } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import LanguageSwitcher from '../components/LanguageSwitcher.jsx';
import { resetDemo } from '../services/demoStore.js';
import { endSession } from '../services/studentService.js';
import { PageHead } from './parts.jsx';

export default function SettingsPage() {
  const { t } = useI18n();
  const theme = useTheme();
  const [confirming, setConfirming] = useState(false);
  const [wasReset, setWasReset] = useState(false);
  const reset = () => {
    resetDemo();
    setConfirming(false);
    setWasReset(true);
  };
  return (
    <>
      <PageHead title={t('portal.nav.settings')} />
      <ul className="settings">
        <li><div><h2>{t('common.language')}</h2></div><LanguageSwitcher /></li>
        <li><div><h2>{t('settings.theme')}</h2></div><SegmentedControl size="sm" label={t('settings.theme')} value={theme} onChange={setTheme} options={['light', 'dark'].map((value) => ({ value, label: t(`settings.${value}`) }))} /></li>
        <li><div><h2>{t('auth.password')}</h2><p>{t('settings.passwordNote')}</p></div><Link to="/forgot-password" className="btn btn-outline-primary">{t('settings.change')}</Link></li>
        <li><div><h2>{t('settings.resetTitle')}</h2><p role="status">{wasReset ? t('settings.resetDone') : t('settings.resetNote')}</p></div><button type="button" className="btn btn-outline-primary" onClick={() => setConfirming(true)}>{t('settings.reset')}</button></li>
        <li><div><h2>{t('portal.logout')}</h2></div><button type="button" className="btn btn-outline-primary" onClick={endSession}>{t('portal.logout')}</button></li>
      </ul>
      <Dialog open={confirming} onClose={() => setConfirming(false)} labelledBy="reset-title" closeLabel={t('common.close')}>
        <div className="confirm">
          <h2 id="reset-title">{t('settings.confirmTitle')}</h2>
          <p>{t('settings.confirmBody')}</p>
          <div className="confirm__actions">
            <button type="button" className="btn btn-outline-primary" onClick={() => setConfirming(false)}>{t('settings.cancel')}</button>
            <button type="button" className="btn btn-primary" onClick={reset}>{t('settings.reset')}</button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
