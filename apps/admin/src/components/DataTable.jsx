import { useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';

const PAGE_SIZE = 20;

/**
 * A table that turns into cards on phones. `columns` are { key, cell(row), end, bare }: the first one is
 * the row's name and carries the link; `end` aligns numbers; `bare` hides the label on a phone.
 */
export default function DataTable({ label, columns, rows, rowKey = (r) => r.id, rowTo }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(PAGE_SIZE);
  const [first, ...rest] = columns;
  return (
    <>
      <table className="data-table" aria-label={label}>
        <thead><tr>{columns.map((c) => <th key={c.key} scope="col" className={c.end ? 'is-end' : undefined}>{t(`columns.${c.key}`)}</th>)}</tr></thead>
        <tbody>
          {rows.slice(0, shown).map((row) => (
            <tr key={rowKey(row)}>
              <th scope="row">{rowTo ? <Link to={rowTo(row)}>{first.cell(row)}</Link> : first.cell(row)}</th>
              {rest.map((c) => <td key={c.key} data-label={c.bare ? undefined : t(`columns.${c.key}`)} className={c.end ? 'is-end' : undefined}>{c.cell(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > shown && <button type="button" className="btn btn-outline-primary page-action" onClick={() => setShown(shown + PAGE_SIZE)}>{t('common.showMore')}</button>}
    </>
  );
}
