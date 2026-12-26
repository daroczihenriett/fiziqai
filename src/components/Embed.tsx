import Link from '@docusaurus/Link';

import type {Embed as EmbedSource} from '@site/src/markdown/embeds';

import styles from './Embed.module.css';

const sources = {
  youtube: {defaultTitle: 'YouTube-videó', credit: 'Megnyitás a YouTube-on'},
  phet: {
    defaultTitle: 'PhET-szimuláció',
    credit: 'PhET Interactive Simulations, University of Colorado Boulder',
  },
};

type EmbedProps = EmbedSource & {
  title: string;
  link: string;
};

export default function Embed({type, src, title, link}: EmbedProps) {
  const {defaultTitle, credit} = sources[type];
  return (
    <figure className={styles.embed}>
      <iframe
        src={src}
        title={title || defaultTitle}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture"
        allowFullScreen
      />
      <figcaption>
        {title && `${title} · `}
        <Link to={link}>{credit}</Link>
      </figcaption>
    </figure>
  );
}
