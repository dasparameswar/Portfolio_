import { person } from '../data/profile';
import Mark from './Mark';
import Sound from './Sound';

export default function Header({ onHome }) {
  const to = (id) => (onHome ? `#${id}` : `/#${id}`);
  return (
    <header className="top" id="top">
      <a href="/" className="home" aria-label={`${person.name}, home`} aria-current={onHome ? 'page' : undefined}>
        <Mark />
      </a>
      {onHome && <Sound />}
      <nav aria-label="Main">
        <a href={to('kai')}>Work</a>
        <a href={to('about')}>About</a>
        <a href={to('contact')}>Contact</a>
        <a href={person.resume}>Résumé</a>
      </nav>
    </header>
  );
}
