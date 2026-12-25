import { useState } from 'react';
import { PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import LogList from '../components/LogList.jsx';
import { useAdmin } from '../services/adminStore.js';

const STEP = 30;

export default function LogPage() {
  const { t } = useI18n();
  const log = useAdmin((s) => s.log);
  const [shown, setShown] = useState(STEP);
  return (
    <>
      <PageHead title={t('nav.log')} lead={t('leads.log')} />
      <LogList entries={log.slice(0, shown)} />
      {log.length > shown && <button type="button" className="btn btn-outline-primary page-action" onClick={() => setShown(shown + STEP)}>{t('common.showMore')}</button>}
    </>
  );
}
