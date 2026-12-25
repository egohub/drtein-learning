import { useI18n } from '@drtein/i18n';
import { findCourse } from '../services/studentService.js';

/** What an order is for: a course, or a subscription plan. */
export function useOrderTitle() {
  const { t, pick } = useI18n();
  return (order) => (order.plan ? `${t('pricing.plan.name')} (${t(`pricing.plan.${order.plan}`)})` : pick(findCourse(order.courseId).title));
}
