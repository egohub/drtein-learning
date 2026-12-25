import { useCallback } from 'react';
import { useParams } from 'react-router';
import { CloudOff } from 'lucide-react';
import { hasAccess, loadEbookContent, useStudent } from '@drtein/data';
import { PageHead, StatusMessage, useRequest } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { findCourse, getEbooks } from '../services/studentService.js';
import NoAccess from './NoAccess.jsx';

function Tables({ book }) {
  const { t, pick, formatNumber } = useI18n();
  return (
    <>
      <h2>{t('ebooks.volumes')}</h2>
      <table className="ebook__table">
        <thead><tr><th scope="col">{t('ebooks.measure')}</th><th scope="col">mL</th></tr></thead>
        <tbody>{book.volumes.map(([name, ml]) => <tr key={name}><th scope="row">{name}</th><td>{formatNumber(ml)}</td></tr>)}</tbody>
      </table>
      <h2>{t('ebooks.equations')}</h2>
      {book.equations.map((e) => (
        <section key={e.name} className="ebook__equation"><h3>{e.name}</h3><p className="ebook__formula" lang="en">{e.formula}</p><p>{pick(e.note)}</p></section>
      ))}
    </>
  );
}

function Content({ id }) {
  const { t, pick } = useI18n();
  const { status, data, retry } = useRequest(useCallback(() => loadEbookContent(id), [id]));
  if (status === 'loading') return <div className="portal__loading" role="status" aria-label={t('portal.loading')}><span /><span /><span /></div>;
  if (status === 'error') return <StatusMessage role="alert" icon={CloudOff} title={t('ebooks.failed')} body={t('courses.errorBody')} actionLabel={t('common.retry')} onAction={retry} />;
  return (
    <>
      {data?.body && <div className="ebook__body">{pick(data.body)}</div>}
      {data?.volumes && <Tables book={data} />}
    </>
  );
}

export default function EbookPage() {
  const { t, pick } = useI18n();
  const { id } = useParams();
  const book = getEbooks().find((b) => b.id === id);
  const owned = useStudent((s) => Boolean(book && hasAccess(s, book.courseId)));
  if (!book) return <NotFoundPage />;
  if (!owned) return <NoAccess course={findCourse(book.courseId)} />;
  return (
    <article className="ebook">
      <PageHead title={pick(book.title)} lead={pick(book.summary)} back={{ to: '/learn/ebooks', label: t('portal.nav.ebooks') }} />
      <p className="notice">{t('ebooks.sample')}</p>
      <Content id={id} />
    </article>
  );
}
