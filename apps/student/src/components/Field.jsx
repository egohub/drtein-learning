import { Field as BaseField } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';

/** `error` is a key under auth.errors, as the form rules return it. */
export default function Field({ error, ...rest }) {
  const { t } = useI18n();
  return <BaseField {...rest} error={error && t(`auth.errors.${error}`)} showLabel={t('auth.showPassword')} />;
}
