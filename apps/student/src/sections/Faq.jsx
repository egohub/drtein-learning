import { ChevronDown } from 'lucide-react';
import Photo from '../components/Photo.jsx';
import { useI18n } from '@drtein/i18n';

export default function Faq() {
  const { t } = useI18n();
  return (
    <section id="faq" className="section section--surface">
      <div className="container-xl faq">
        <div>
          <h2>{t('faq.title')}</h2>
          <Photo name="lungs" sizes="(min-width: 992px) 35vw, 100vw" />
        </div>
        <div>
          {t('faq.items').map(({ q, a }, i) => (
            <details key={i} name="faq">
              <summary>{q}<ChevronDown size={20} aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
