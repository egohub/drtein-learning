import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { I18nProvider } from '@drtein/i18n';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fontsource-variable/source-sans-3/wght.css';
import '@fontsource-variable/source-serif-4/wght.css';
import '@fontsource-variable/noto-sans-myanmar/index.css';
import '@fontsource/noto-serif-myanmar/myanmar-600.css';
import '@drtein/ui/styles.css';
import './app.css';
import './portal/portal.css';
import my from './locales/my.json';
import en from './locales/en.json';
import App from './App.jsx';

const messages = { my, en };

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider messages={messages}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </I18nProvider>
  </StrictMode>,
);
