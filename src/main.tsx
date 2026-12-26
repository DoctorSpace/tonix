import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Router } from './router';
import { AppProvider } from './state';
import './styles/tokens.css';
import './styles/base.css';

if (import.meta.env.DEV) await import('./devDate');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <Router />
    </AppProvider>
  </StrictMode>,
);
