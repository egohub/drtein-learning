import { findCourse } from '@drtein/data';
import { useI18n } from '@drtein/i18n';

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

/** What was sold: a course or a subscription plan. */
export function useSoldTitle() {
  const { t, pick } = useI18n();
  return (order) => (order.plan ? t(`sold.${order.plan}`) : pick(findCourse(order.courseId).title));
}

/** Someone who signed up without a name goes by their email. */
export const personName = (student) => student?.name || student?.email || '';
export const bothLanguages = (field) => (field && typeof field === 'object' ? `${field.my} ${field.en}` : field ?? '');
