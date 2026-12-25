import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { LanguageSwitcher, Logo, ThemeToggle, usePageTitle } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { signIn, useAdmin, useUser } from '../services/adminStore.js';

/** The sample has no password. Real staff accounts come with the backend. */
export default function LoginPage() {
  const { t } = useI18n();
  usePageTitle(t('login.title'), t('login.title'));
  const staff = useAdmin((s) => s.staff).filter((m) => m.active);
  const from = useLocation().state?.from ?? '/';
  const [chosen, setChosen] = useState(staff[0].id);
  if (useUser()) return <Navigate to={from} replace />;
  return (
    <main id="main" tabIndex={-1} className="login">
      <div className="login__head">
        <Logo />
        <div className="site-header__actions"><LanguageSwitcher /><ThemeToggle toDarkLabel={t('common.toDark')} toLightLabel={t('common.toLight')} /></div>
      </div>
      <form className="box" onSubmit={(e) => { e.preventDefault(); signIn(chosen); }}>
        <h1>{t('login.title')}</h1>
        <p>{t('login.lead')}</p>
        <fieldset>
          <legend>{t('login.choose')}</legend>
          {staff.map((m) => (
            <label key={m.id} className="choice">
              <input type="radio" name="staff" checked={chosen === m.id} onChange={() => setChosen(m.id)} />
              <span>{m.name}<small>{t(`roles.${m.role}`)}: {t(`roleNotes.${m.role}`)}</small></span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className="btn btn-primary">{t('login.enter')}</button>
        <p className="fine-print">{t('login.note')}</p>
      </form>
    </main>
  );
}
