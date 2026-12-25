import SegmentedControl from './SegmentedControl.jsx';
import { useI18n } from '@drtein/i18n';

// Each language is named in itself, so these two labels are the same in every translation.
const OPTIONS = [
  { value: 'my', label: '\u1019\u103C\u1014\u103A\u1019\u102C', lang: 'my' },
  { value: 'en', label: 'English', lang: 'en' },
];

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  return <SegmentedControl size="sm" label={t('common.language')} options={OPTIONS} value={lang} onChange={setLang} />;
}
