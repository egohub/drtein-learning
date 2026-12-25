import { decidedAt } from './peopleService.js';

const percentOf = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

/** The last `count` calendar months, oldest first: [{ key: '2026-12', start, end }]. */
export function lastMonths(count, now = new Date()) {
  return Array.from({ length: count }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return { key: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`, start, end: new Date(start.getFullYear(), start.getMonth() + 1, 1) };
  });
}

export const isWithin = (iso, { start, end }) => new Date(iso) >= start && new Date(iso) < end;
const sum = (orders) => orders.reduce((total, o) => total + o.amount, 0);

/** Income counts in the month a payment was approved. */
export function incomeReport(orders, months) {
  const span = { start: months[0].start, end: months.at(-1).end };
  const approved = orders.filter((o) => o.status === 'approved' && isWithin(decidedAt(o), span));
  const group = (keyOf) => {
    const ids = [...new Set(approved.map(keyOf))];
    return ids.map((id) => {
      const orders = approved.filter((o) => keyOf(o) === id);
      return { id, first: orders[0], count: orders.length, income: sum(orders) };
    }).sort((a, b) => b.income - a.income);
  };
  return {
    approved, total: sum(approved),
    monthly: months.map((m) => ({ ...m, income: sum(approved.filter((o) => isWithin(decidedAt(o), m))) })),
    byMethod: group((o) => o.method), byItem: group((o) => o.plan ?? o.courseId),
  };
}

export const passRate = (attempts) => percentOf(attempts.filter((a) => a.passed).length, attempts.length);

/** How often each question was answered wrong, hardest first. */
export function questionDifficulty(attempts) {
  const ids = [...new Set(attempts.flatMap((a) => a.items))];
  return ids.map((id) => {
    const asked = attempts.filter((a) => a.items.includes(id));
    return { id, asked: asked.length, wrong: percentOf(asked.filter((a) => a.wrong.includes(id)).length, asked.length) };
  }).sort((a, b) => b.wrong - a.wrong);
}

/** Average share of the lessons finished by the students who have the course. */
export function completion(courseId, lessonCount, students) {
  const having = students.filter((s) => s.enrolled[courseId] || s.viaPlan[courseId]);
  const finished = having.reduce((n, s) => n + Math.min(s.progress[courseId] ?? 0, lessonCount), 0);
  return { students: having.length, percent: percentOf(finished, having.length * lessonCount) };
}

/** Text that starts like a formula gets a quote mark, so a spreadsheet doesn't run it. */
const cell = (value) => {
  const text = String(value ?? '');
  const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

/** The mark at the start makes Excel read the Burmese text correctly. */
export function downloadCsv(name, rows) {
  const blob = new Blob([`\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
