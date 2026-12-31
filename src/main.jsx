import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { findRoute } from './routes';

/* Addresses from the earlier version of the site, and where their content lives now. */
const MOVED = { 'act-1': '', 'act-2': 'record', 'act-3': 'record', 'act-4': 'kai', 'act-5': 'contact' };
const old = window.location.hash.slice(1);
if (old in MOVED) {
  window.history.replaceState(null, '', MOVED[old] ? `#${MOVED[old]}` : window.location.pathname);
  document.getElementById(MOVED[old])?.scrollIntoView();
}

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <App route={findRoute(window.location.pathname)} />
  </StrictMode>
);

// The built pages arrive complete and React only takes them over; `npm run dev` starts empty.
if (root.firstElementChild) hydrateRoot(root, app);
else {
  createRoot(root).render(app);
  // the built pages can be scrolled to a #place straight away; here it has to exist first
  if (window.location.hash) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView()));
}
