import { useState } from 'react';
import { setSound } from '../world/sound';

/* Off until pressed: nobody likes a page that starts making noise. */
export default function Sound() {
  const [on, setOn] = useState(false);
  const turn = () => {
    setSound(!on);
    setOn(!on);
  };
  return (
    <button type="button" className="sound only-world" aria-pressed={on} onClick={turn}>
      <span className="bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      Sound<span className="sr-only"> of the sea</span>
    </button>
  );
}
