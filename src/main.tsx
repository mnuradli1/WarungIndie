import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Tautan yang dibagikan (/g/<slug>/) membuka halaman game yang sama dengan #game/<slug>.
const shared = window.location.pathname.match(/^\/g\/([^/]+)\/?$/);
if (shared) window.history.replaceState(null, '', `/#game/${shared[1]}`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
