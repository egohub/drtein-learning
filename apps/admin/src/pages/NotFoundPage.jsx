import { SearchX } from 'lucide-react';
import { Empty, usePageTitle } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';

export default function NotFoundPage() {
  const { t } = useI18n();
  usePageTitle(t('notFound.title'), t('notFound.title'));
  return <Empty icon={SearchX} title={t('notFound.title')} body={t('notFound.body')} to="/" action={t('nav.dashboard')} />;
}
