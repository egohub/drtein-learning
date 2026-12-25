import { useCatalog } from '@drtein/data';
import { Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import EditPage from '../components/EditPage.jsx';
import ListPage from '../components/ListPage.jsx';
import { STATUS_TONES, useOptions } from '../components/labels.js';
import { usePeople } from '../services/peopleService.js';

const isPast = (date) => Boolean(date) && new Date(`${date}T23:59:59`) < new Date();
const statusOf = (c) => {
  if (!c.active) return 'off';
  return isPast(c.expiresAt) ? 'expired' : 'active';
};

export function CouponsPage() {
  const { t, pick, formatNumber, formatPrice, formatDate } = useI18n();
  const { options } = useOptions();
  const coupons = useCatalog((c) => c.coupons);
  const courses = useCatalog((c) => c.courses);
  const { orders } = usePeople();
  const used = (c) => orders.filter((o) => o.coupon === c.code && ['checking', 'approved'].includes(o.status)).length;
  return (
    <ListPage
      page="coupons" rows={coupons} newTo="/coupons/new" rowTo={(c) => `/coupons/${c.id}`} searchText={(c) => c.code}
      filters={[{ name: 'status', options: options('status', ['active', 'expired', 'off']), matches: (c, v) => statusOf(c) === v }]}
      columns={[
        { key: 'code', cell: (c) => c.code },
        { key: 'discount', cell: (c) => (c.kind === 'percent' ? `${formatNumber(c.amount)}%` : formatPrice(c.amount)) },
        { key: 'course', cell: (c) => (c.courseId ? pick(courses.find((x) => x.id === c.courseId).title) : t('coupons.allCourses')) },
        { key: 'used', cell: (c) => (c.maxUses ? t('coupons.usedOf', { used: used(c), max: c.maxUses }) : formatNumber(used(c))) },
        { key: 'expires', cell: (c) => (c.expiresAt ? formatDate(c.expiresAt) : t('coupons.never')) },
        { key: 'status', cell: (c) => <Tag tone={STATUS_TONES[statusOf(c)]}>{t(`status.${statusOf(c)}`)}</Tag> },
      ]}
    />
  );
}

export function CouponEditPage() {
  const { t } = useI18n();
  const { options, records } = useOptions();
  const courses = useCatalog((c) => c.courses).filter((c) => c.access === 'purchase');
  const isPercent = (v) => v.kind === 'percent';
  return (
    <EditPage
      table="coupons" nameOf={(c) => c.code} deletable
      blank={{ kind: 'percent', courseId: '', active: 'yes' }}
      toForm={(c) => ({ ...c, percent: isPercent(c) ? c.amount : '', fixed: isPercent(c) ? '' : c.amount, active: c.active === false ? 'no' : 'yes' })}
      toRecord={({ percent, fixed, ...c }) => ({ ...c, code: c.code.toUpperCase(), active: c.active === 'yes', amount: isPercent(c) ? percent : fixed })}
      fields={[
        { name: 'code', hint: 'code', rule: (v) => (/^[a-z0-9-]{3,20}$/i.test(v) ? null : 'codeFormat') },
        { name: 'kind', type: 'select', options: options('kinds', ['percent', 'fixed']) },
        { name: 'percent', type: 'number', min: 1, max: 90, when: isPercent },
        { name: 'fixed', type: 'number', min: 100, max: 10000000, when: (v) => !isPercent(v), rule: (v, all) => (courses.some((c) => (!all.courseId || c.id === all.courseId) && Number(v) >= c.price) ? 'discountTooHigh' : null) },
        { name: 'courseId', type: 'select', options: [{ value: '', label: t('coupons.allCourses') }, ...records(courses)], optional: true },
        { name: 'expiresAt', type: 'date', optional: true },
        { name: 'maxUses', type: 'number', min: 1, max: 100000, optional: true },
        { name: 'active', type: 'select', options: options('onOff', ['yes', 'no']) },
      ]}
    />
  );
}
