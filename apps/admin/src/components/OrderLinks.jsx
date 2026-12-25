import { Link } from 'react-router';
import { ChevronRight, ReceiptText } from 'lucide-react';
import { findCourse } from '@drtein/data';
import { useI18n } from '@drtein/i18n';
import { usePeople } from '../services/peopleService.js';
import { personName } from './labels.js';

export default function OrderLinks({ orders }) {
  const { t, pick, formatPrice, formatDate } = useI18n();
  const { students } = usePeople();
  return (
    <ul className="link-list">
      {orders.map((o) => (
        <li key={o.id}>
          <Link to={`/orders/${o.id}`}>
            <ReceiptText size={20} aria-hidden="true" />
            <span>{personName(students.find((s) => s.id === o.studentId))}<br /><small>{pick(findCourse(o.courseId).title)} · {formatPrice(o.amount)} · {t(`methods.${o.method}`)} · {formatDate(o.history.at(-1).at)}</small></span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
