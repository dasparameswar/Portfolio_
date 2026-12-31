import Shot from '../components/Shot';
import { projects } from '../data/work';
import { person } from '../data/profile';

/*
 * Inside a project's screen. It opens on the same picture that fills the window at the end of the
 * dive, so arriving here feels like the same movement. The words are in data/cases.js.
 */
const Screen = ({ project: p, first }) => (
  <picture>
    <source type="image/avif" srcSet={`/world/pages/${p.screen}.avif`} />
    <img src={`/world/pages/${p.screen}.webp`} width="1920" height="1200" alt={first ? p.screenAlt : ''} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} />
  </picture>
);

export default function Project({ study }) {
  const i = projects.findIndex((p) => p.slug === study.slug);
  const next = projects[(i + 1) % projects.length];
  return (
    <main id="main" className="inside">
      <div className="lit">
        <Screen project={projects[i]} first />
        <div className="lit-words">
          <h1>{study.name}</h1>
          <p>{study.line}</p>
        </div>
      </div>

      <div className="glance">
        <dl>
          {study.glance.map((g) => (
            <div key={g.label}>
              <dt>{g.label}</dt>
              <dd>{g.text}</dd>
            </div>
          ))}
        </dl>
        {study.links.length > 0 && (
          <p className="ways">
            {study.links.map((l) => (
              <a key={l.href} className="pill" href={l.href} target="_blank" rel="noopener">
                {l.text}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </p>
        )}
      </div>

      {study.lead && (
        <figure className="wide">
          <Shot {...study.lead} sizes="(min-width: 64rem) 62rem, 92vw" />
          <figcaption>{study.leadCaption}</figcaption>
        </figure>
      )}

      {study.about && (
        <section className="tell">
          <h2>What it is</h2>
          <div>
            {study.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {study.portals && (
              <ul className="portals">
                {study.portals.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
      {study.problem && (
        <section className="tell">
          <h2>The problem</h2>
          <div>
            {study.problem.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
      )}
      {study.constraints && (
        <section className="tell">
          <h2>What made it hard</h2>
          <ul>
            {study.constraints.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}
      {study.decisions && (
        <section className="decisions" aria-labelledby="decisions">
          <h2 id="decisions">What I decided</h2>
          {study.decisions.map((d) => (
            <article key={d.title}>
              <h3>{d.title}</h3>
              <div>
                <p className="does">{d.does}</p>
                <p className="built">{d.built}</p>
              </div>
              {d.shot && (
                <figure>
                  <Shot {...d.shot} sizes="(min-width: 64rem) 62rem, 92vw" />
                  <figcaption>{d.caption}</figcaption>
                </figure>
              )}
            </article>
          ))}
        </section>
      )}
      {study.now && (
        <section className="tell">
          <h2>Where it stands</h2>
          <div>
            {study.now.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
      )}

      <nav className="onward" aria-label="Next">
        <a href={`/work/${next.slug}/`} className="next">
          <Screen project={next} />
          <span>Next: {next.name}</span>
        </a>
        <p>
          <a href={`/#${study.slug}`}>Back to the hall</a>
          <a href={`mailto:${person.email}`}>{person.email}</a>
        </p>
      </nav>
    </main>
  );
}
