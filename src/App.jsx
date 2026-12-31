import Header from './components/Header';
import { caseBySlug } from './data/cases';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Project from './pages/Project';

export default function App({ route }) {
  return (
    <>
      <a href="#main" className="skip">
        Skip to the content
      </a>
      <Header onHome={route.page === 'home'} />
      {route.page === 'home' && <Home />}
      {route.page === 'project' && <Project study={caseBySlug[route.slug]} />}
      {route.page === 'missing' && <NotFound />}
    </>
  );
}
