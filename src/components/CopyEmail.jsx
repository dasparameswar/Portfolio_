import { useEffect, useRef, useState } from 'react';
import { person } from '../data/profile';

/* The address as a link, and a button that copies it and says truthfully whether that worked. */
export default function CopyEmail() {
  const [said, setSaid] = useState('');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(person.email);
      setSaid('Copied');
    } catch {
      setSaid('That didn’t work. Please select the address instead.');
    }
    timer.current = setTimeout(() => setSaid(''), 3000);
  };

  return (
    <p className="email">
      <a href={`mailto:${person.email}`}>{person.email}</a>
      <span className="copy">
        <button type="button" className="needs-script" onClick={copy}>
          Copy
          <span className="sr-only"> the address</span>
        </button>
        <span role="status">{said}</span>
      </span>
    </p>
  );
}
