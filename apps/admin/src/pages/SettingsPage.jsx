import { PAYMENT_METHODS, useCatalog } from '@drtein/demo';
import { LanguageSwitcher, PageHead, SegmentedControl, setTheme, useTheme } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { ConfirmButton } from '../components/actions.jsx';
import RecordForm from '../components/RecordForm.jsx';
import { notify } from '../components/Toast.jsx';
import { saveAccounts } from '../services/contentService.js';
import { resetEverything } from '../services/staffService.js';

/** A method needs both its name and its number, or neither. */
const checkPairs = (values) => Object.assign({}, ...PAYMENT_METHODS.map((m) => {
  const [name, number] = [`${m}Name`, `${m}Number`];
  const empty = [name, number].filter((k) => !values[k]?.trim());
  return empty.length === 1 ? { [empty[0]]: ['required'] } : {};
}));

export default function SettingsPage() {
  const { t } = useI18n();
  const theme = useTheme();
  const accounts = useCatalog((c) => c.accounts);
  const save = async (values) => {
    await saveAccounts(Object.fromEntries(PAYMENT_METHODS.map((m) => [m, { name: values[`${m}Name`] ?? '', number: values[`${m}Number`] ?? '' }])));
    notify('saved');
  };
  return (
    <>
      <PageHead title={t('nav.settings')} />
      <section className="box">
        <h2>{t('settings.accounts')}</h2>
        <p>{t('settings.accountsNote')}</p>
        <RecordForm
          key={JSON.stringify(accounts)} onSave={save} check={checkPairs}
          initial={Object.fromEntries(PAYMENT_METHODS.flatMap((m) => [[`${m}Name`, accounts[m]?.name], [`${m}Number`, accounts[m]?.number]]))}
          fields={PAYMENT_METHODS.flatMap((m) => [{ name: `${m}Name`, optional: true }, { name: `${m}Number`, optional: true }])}
        />
      </section>
      <ul className="settings">
        <li><div><h2>{t('common.language')}</h2></div><LanguageSwitcher /></li>
        <li><div><h2>{t('settings.theme')}</h2></div><SegmentedControl size="sm" label={t('settings.theme')} value={theme} onChange={setTheme} options={['light', 'dark'].map((value) => ({ value, label: t(`settings.${value}`) }))} /></li>
        <li>
          <div><h2>{t('settings.reset')}</h2><p>{t('settings.resetNote')}</p></div>
          <ConfirmButton label={t('settings.resetButton')} title={t('settings.resetTitle')} body={t('settings.resetBody')} change={async () => resetEverything()} done="reset" />
        </li>
      </ul>
    </>
  );
}
