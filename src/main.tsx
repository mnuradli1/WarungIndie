import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ensureCleanGameServiceWorkers, registerHostServiceWorker } from './lib/swCleanup';
import './index.css';

void ensureCleanGameServiceWorkers();
registerHostServiceWorker();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
