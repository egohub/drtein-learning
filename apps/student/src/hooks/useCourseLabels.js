import { useI18n } from '@drtein/i18n';

/** What a course costs and what access it gives, plus where its main action leads. */
export function useCourseLabels(course) {
  const { t, formatPrice } = useI18n();
  switch (course.access) {
    case 'free':
      return { price: t('courses.free'), access: t('courses.freeAccess'), cta: t('courses.ctaFree'), to: '/register' };
    case 'subscription':
      return { price: t('courses.subscription'), access: t('courses.whileActive'), cta: t('courses.ctaSubscription'), to: '/#pricing' };
    default:
      return { price: formatPrice(course.price), access: t('courses.lifetime'), cta: t('courses.ctaPurchase'), to: `/learn/orders/new/${course.id}` };
  }
}
