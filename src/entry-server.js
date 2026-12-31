/* What scripts/prerender.mjs needs: the list of pages, and a way to turn one into HTML. */
import { StrictMode, createElement } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { person } from './data/profile';
import { ORIGIN, notFound, routes } from './routes';

export { ORIGIN, notFound, person, routes };

export const render = (route) => renderToString(createElement(StrictMode, null, createElement(App, { route })));
