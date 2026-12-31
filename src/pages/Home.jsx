import { useEffect, useRef } from 'react';
import CopyEmail from '../components/CopyEmail';
import Out from '../components/Out';
import Still from '../components/Still';
import Tools from '../components/Tools';
import { abilities, calls, certificates, channels, education, jobs, person } from '../data/profile';
import { more, projects } from '../data/work';
import { goInside, openWorld, skipWelcome, walkTo } from '../world';

/*
 * One walk through three letters. D holds the work, A is about him, S is for saying hello.
 *
 * Each <Rest> is a spot where the camera stands still: `at` names it on the walk
 * (design/world/paths.py). Between two of them, <Walk> is empty page to scroll through.
 * Without the world (see src/world/index.js) the walks close up and each rest shows a still.
 */
const pages = Object.fromEntries(
  ['kai', 'aurora', 'lake', 'cohors', 'career', 'web', 'decor', 'amore', 'studio'].map((name) => [name, { page: `/world/pages/${name}.avif`, long: ['kai', 'lake', 'cohors'].includes(name) && `/world/pages/${name}-long.avif` }])
);

const Rest = ({ at, focus, className = '', children, still, ...rest }) => (
  <section className={`rest ${className}`} data-rest={at} data-focus={focus} {...rest}>
    {still}
    {children}
  </section>
);

const Walk = ({ screens }) => <div className="walk" style={{ '--long': screens }} aria-hidden="true" />;

function Project({ project: p }) {
  return (
    <Rest
      at={`hall:${p.screen}`}
      id={p.slug}
      className={`project words-${p.side}`}
      focus={p.side === 'left' ? 1 : -1}
      aria-labelledby={`${p.slug}-name`}
      still={<Still name={`hall-${p.screen}`} alt={p.screenAlt} />}
    >
      <div className="stand">
        <div className="words">
          <h2 id={`${p.slug}-name`}>{p.name}</h2>
          <p>{p.short}</p>
          <p className="ways">
            <a className="pill" href={`/work/${p.slug}/`} onClick={(e) => goInside(e, p.screen)}>
              Go inside<span className="sr-only"> {p.name}</span>
            </a>
            {p.link && <Out href={p.link.href}>{p.link.text}</Out>}
          </p>
        </div>
      </div>
    </Rest>
  );
}

const Row = ({ item }) => (
  <li>
    <h4>{item.href ? <Out href={item.href}>{item.name}</Out> : item.name}</h4>
    <p>{item.does}</p>
    <p className="with">{item.built}</p>
  </li>
);

const Entry = ({ title, when, facts }) => (
  <li>
    <h4>{title}</h4>
    {when && <p className="with">{when}</p>}
    <ul>
      {facts.map((fact) => (
        <li key={fact}>{fact}</li>
      ))}
    </ul>
  </li>
);

export default function Home() {
  const view = useRef(null);
  useEffect(() => openWorld(view.current, pages), []);

  return (
    <main id="main">
      <canvas ref={view} className="view" aria-hidden="true" />

      <Rest at="dusk:hero" className="hero" focus={0.6} still={<><Still name="dusk-hero" first alt="Three letters as tall as buildings, D, A and S, stand in the sea at dusk. Stepping stones lead to a lit door in the D, and Parameswar Das leans beside it." /><Still name="arrive-far" className="night" alt="" /></>}>
        <div className="stand">
          <div className="words">
            <h1>
              <span>Hello, I’m</span> {person.name}
            </h1>
            <p>
              Full-stack developer in Hyderabad. <br />
              My work is inside.
            </p>
            <p className="ways">
              <a className="pill" href="#kai" onClick={(e) => walkTo(e, 'kai')}>
                Walk in
              </a>
            </p>
          </div>
        </div>
      </Rest>
      <button type="button" className="skip-welcome" onClick={skipWelcome}>
        Skip
      </button>
      <Walk screens={2.6} />

      <h2 className="sr-only" id="work">
        Work
      </h2>
      {projects.map((p, i) => (
        <div key={p.slug} className="step">
          {i > 0 && <Walk screens={1.35} />}
          <Project project={p} />
        </div>
      ))}
      <Walk screens={1.4} />

      <Rest at="hall:more" id="more" className="reading" aria-labelledby="more-name" still={<Still name="hall-more" alt="The end of the hall: four smaller screens in the water, and a door full of light." />}>
        <div className="sheet">
          <h2 id="more-name">More work</h2>
          {more.map((group) => (
            <div key={group.title} className="group">
              <h3>{group.title}</h3>
              <ul className="rows">
                {group.items.map((item) => (
                  <Row key={item.name} item={item} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Rest>
      <Walk screens={2.6} />

      <Rest at="gate:about" id="about" className="about words-right" focus={0} aria-labelledby="about-name" still={<Still name="gate-about" alt="Night. Parameswar Das leans against the leg of the A, one hand at his collar, with the S and its lit door behind him." />}>
        <div className="stand">
          <div className="words">
            <h2 id="about-name">I take things apart first.</h2>
            <p>I grew up in Odisha, speaking Odia, Hindi and English, and pulling software apart to see how it worked long before I could build any.</p>
            <p>A computer science degree in Pune came next. Then phone apps for logistics and fuel, web apps for healthcare, and now AI, 3D and infrastructure.</p>
            <p>I take freelance and contract work, {person.hoursPerWeek}, mostly in the evening, India time.</p>
          </div>
        </div>
      </Rest>
      <Walk screens={0.9} />

      <Rest at="gate:record" id="record" className="reading" aria-labelledby="record-name" still={<Still name="gate-record" alt="" />}>
        <div className="sheet">
          <h2 id="record-name">The record</h2>
          <div className="group">
            <h3>Where I’ve worked and learned</h3>
            <ul className="entries">
              {jobs.map((job) => (
                <Entry key={job.company} title={job.company} when={`${job.role}, ${job.period.toLowerCase()}`} facts={job.facts} />
              ))}
              <Entry title={education.degree} when={education.period} facts={[`${education.school}. Final grade ${education.grade}.`, `${education.coursework.join(', ')}.`]} />
              <Entry title="Certificates" facts={certificates.map((c) => `${c.name}, ${c.when}`)} />
            </ul>
          </div>
          <div className="group">
            <h3>What I can do, and where to see it</h3>
            <ul className="rows">
              {abilities.map((a) => (
                <Row key={a.can} item={{ name: a.can, does: a.proof, built: a.with }} />
              ))}
            </ul>
          </div>
        </div>
      </Rest>
      <Walk screens={1.5} />

      <Rest at="gate:boats" id="boats" className="boats words-left" aria-labelledby="boats-name" still={<Still name="gate-boats" alt="The last of the night. The three letters stand in the sea under a purple sky." />}>
        <div className="stand">
          <div className="words">
            <h2 id="boats-name">Set a lamp on the water.</h2>
            <p>Every autumn in Odisha, people float small lamp-boats before sunrise, for the sailors who once left its shores.</p>
            <p className="only-world">Touch the water and send yours out.</p>
          </div>
        </div>
      </Rest>
      <Walk screens={2.1} />

      <Rest at="gate:contact" id="contact" className="contact" aria-labelledby="contact-name" still={<Still name="gate-contact" alt="Sunrise. All three letters stand in still water, and the sun comes up exactly in the gate of the A." />}>
        <div className="stand">
          <div className="hello">
            <h2 id="contact-name">Tell me what you’re building.</h2>
            <CopyEmail />
          </div>
          <div className="ways-in">
            <Tools />
            <ul className="channels">
              {channels.map((c) => (
                <li key={c.label}>
                  <a href={c.href}>{c.label === 'Phone' ? c.text : c.label}</a>
                </li>
              ))}
            </ul>
            <p className="hours">Calls: {calls.summary}.</p>
          </div>
        </div>
      </Rest>
      <Walk screens={0.8} />

      <Rest at="gate:end" className="last">
        <footer>
          <p>
            {person.name}, {person.location}
          </p>
          <p>
            <a href="/?hello" className="only-world">
              Play the welcome again
            </a>
            <a href="#top">Back to the first door</a>
          </p>
        </footer>
      </Rest>
    </main>
  );
}
