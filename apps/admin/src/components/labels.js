import { useI18n } from '@drtein/i18n';
import { LIVE } from '../services/peopleService.js';

export const STATUS_TONES = {
  available: 'good', soon: 'wait', draft: 'wait', active: 'good', retired: 'wait', suspended: 'bad',
  awaiting: 'wait', checking: 'info', approved: 'good', rejected: 'bad', expired: 'bad', off: 'wait',
};
export const CONTENT_STATUSES = ['draft', 'soon', 'available'];

/** Select options from translation keys: options('status', ['draft']) reads status.draft. */
export function useOptions() {
  const { t, pick } = useI18n();
  return {
    options: (group, values) => values.map((value) => ({ value, label: t(`${group}.${value}`) })),
    records: (list) => list.map((r) => ({ value: r.id, label: pick(r.title ?? r.name) })),
  };
}

/** The live student has no name until one is saved on the student site. */
export function usePersonName() {
  const { t } = useI18n();
  return (student) => {
    if (!student) return '';
    return student.id === LIVE ? t('people.live', { name: student.name || t('people.sample') }) : student.name;
  };
}
export const bothLanguages = (field) => (field && typeof field === 'object' ? `${field.my} ${field.en}` : field ?? '');
