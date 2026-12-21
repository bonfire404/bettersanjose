import { StrictMode } from 'react';

import { IconContext } from '@phosphor-icons/react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';

import App from './App.tsx';
import './i18n';
import './fonts.css';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <IconContext.Provider value={{ weight: 'duotone' }}>
        <App />
      </IconContext.Provider>
    </HelmetProvider>
  </StrictMode>
);
