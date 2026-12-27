import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import {useState} from 'react';

import {statuses} from '../../statuses';
import Simulation from './Simulation';
import styles from './SimulationList.module.css';

export type ListedSimulation = {
  /** The file, e.g. `/simulations/galilei-lejto.html.txt` */
  name: string;
  title: string;
  /** The lessons that have it. The home page and the guide have no status. */
  lessons: {title: string; status?: string; editUrl: string}[];
};

/** Every simulation, for the authors: only the editor links to it, see src/listSimulations.ts. */
export default function SimulationList({simulations}: {simulations: ListedSimulation[]}) {
  return (
    <Layout title="Szimulációk">
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <main className={`container ${styles.page}`}>
        <Heading as="h1">Szimulációk</Heading>
        <p>
          Itt mindegyiket kipróbálhatod. Újat készíteni vagy egy meglévőt módosítani egy tétel
          szerkesztése közben tudsz. Ami új, a mentés után egy-két perccel jelenik meg itt.
        </p>
        {simulations.map((simulation) => (
          <SimulationCard key={simulation.name} {...simulation} />
        ))}
      </main>
    </Layout>
  );
}

function SimulationCard({name, title, lessons}: ListedSimulation) {
  // Many simulations running at once would be too much for a phone
  const [isStarted, setStarted] = useState(false);
  return (
    <article className={styles.card}>
      {isStarted ? (
        <Simulation name={name} />
      ) : (
        <div className={styles.closed}>
          <strong>{title}</strong>
          <button
            type="button"
            className="button button--primary"
            aria-label={`Kipróbálom: ${title}`}
            onClick={() => setStarted(true)}>
            Kipróbálom
          </button>
        </div>
      )}
      {lessons.length > 0 ? (
        <ul className={styles.lessons}>
          {lessons.map((lesson) => (
            <li key={lesson.editUrl}>
              {/* The editor shows this page in a frame */}
              <Link to={lesson.editUrl} target="_top">
                {lesson.title}
              </Link>{' '}
              <span className={styles.status}>
                {statuses.find(({value}) => value === lesson.status)?.label}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.lessons}>Egyik tételben sincs benne.</p>
      )}
    </article>
  );
}
