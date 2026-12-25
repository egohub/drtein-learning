import { Link, useSearchParams } from 'react-router';
import { Plus, SearchX } from 'lucide-react';
import { Field, PageHead, StatusMessage } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import DataTable from './DataTable.jsx';

/**
 * Heading, search, filters and table of one kind of record. Search and filters live in the address, so
 * they survive opening a record and going back. `searchText(row)` is what the search looks in. Filters
 * are { name, options: [{ value, label }], matches(row, value) }.
 */
export default function ListPage({ page, rows, searchText, filters = [], newTo, actions, children, ...table }) {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const set = (name, value) =>
    setParams((current) => {
      if (value) current.set(name, value);
      else current.delete(name);
      return current;
    }, { replace: true });

  const query = (params.get('q') ?? '').trim().toLowerCase();
  const found = rows.filter((row) =>
    (!query || searchText(row).toLowerCase().includes(query))
    && filters.every((f) => !params.get(f.name) || f.matches(row, params.get(f.name))));

  return (
    <>
      <PageHead title={t(`nav.${page}`)} lead={t(`leads.${page}`)}>
        {newTo && <Link to={newTo} className="btn btn-primary"><Plus size={18} aria-hidden="true" />{t(`add.${page}`)}</Link>}
        {actions}
      </PageHead>
      {children}
      {rows.length === 0 ? <StatusMessage icon={SearchX} title={t(`empty.${page}`)} /> : (
        <>
          <div className="list-tools" role="search">
            {searchText && <Field type="search" label={t('common.search')} value={params.get('q') ?? ''} onChange={(e) => set('q', e.target.value)} />}
            {filters.map((f) => (
              <Field key={f.name} as="select" label={t(`filters.${f.name}`)} value={params.get(f.name) ?? ''} onChange={(e) => set(f.name, e.target.value)}>
                <option value="">{t('common.all')}</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Field>
            ))}
          </div>
          <p className="muted" role="status">{t('common.found', { count: found.length })}</p>
          {found.length > 0
            ? <DataTable key={params.toString()} label={t(`nav.${page}`)} rows={found} {...table} />
            : <StatusMessage icon={SearchX} title={t('common.noMatch')} actionLabel={t('common.clear')} onAction={() => setParams({}, { replace: true })} />}
        </>
      )}
    </>
  );
}
