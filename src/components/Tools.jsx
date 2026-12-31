import { useRef } from 'react';
import Estimator from './Estimator';
import Scheduler from './Scheduler';

/* Two things a visitor can do without writing to me first, each in its own window. */
const Sheet = ({ ref, id, title, children }) => (
  <dialog ref={ref} className="window" aria-labelledby={id} closedby="any">
    <div className="window-top">
      <h2 id={id}>{title}</h2>
      <form method="dialog">
        <button className="close">Close</button>
      </form>
    </div>
    {children}
  </dialog>
);

export default function Tools() {
  const price = useRef(null);
  const time = useRef(null);
  return (
    <div className="tools needs-script">
      <button type="button" className="pill" onClick={() => time.current.showModal()}>
        Pick a time to talk
      </button>
      <button type="button" className="pill quiet" onClick={() => price.current.showModal()}>
        Get a rough price
      </button>
      <Sheet ref={price} id="price-title" title="A rough price">
        <Estimator
          onTalk={() => {
            price.current.close();
            time.current.showModal();
          }}
        />
      </Sheet>
      <Sheet ref={time} id="time-title" title="Pick a time to talk">
        <Scheduler />
      </Sheet>
    </div>
  );
}
