export type Embed = {
  type: 'youtube' | 'phet';
  src: string;
};

/** Returns the embeddable address of a YouTube or PhET link, if it is one. */
export function getEmbed(link: string): Embed | undefined {
  if (!URL.canParse(link)) {
    return undefined;
  }
  const url = new URL(link);

  const videoId = getYoutubeId(url);
  if (videoId) {
    const start = getSeconds(url.searchParams.get('t') ?? '');
    return {
      type: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${videoId}${start ? `?start=${start}` : ''}`,
    };
  }

  // Both phet.colorado.edu/hu/simulations/<name> and .../sims/html/<name>/latest/<name>_hu.html
  const simulation = url.pathname.match(/\/(?:simulations|sims\/html)\/([a-z0-9-]+)/)?.[1];
  if (url.hostname === 'phet.colorado.edu' && simulation) {
    return {
      type: 'phet',
      src: `https://phet.colorado.edu/sims/html/${simulation}/latest/${simulation}_all.html?locale=hu`,
    };
  }
  return undefined;
}

/** `90`, `90s` and `1m30s` are the same. */
function getSeconds(time: string): number {
  const [, hours = 0, minutes = 0, seconds = 0] =
    time.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/) ?? [];
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}

function getYoutubeId(url: URL): string | undefined {
  const hostname = url.hostname.replace(/^(www|m)\./, '');
  if (hostname === 'youtu.be') {
    return url.pathname.slice(1);
  }
  if (hostname === 'youtube.com') {
    return url.searchParams.get('v') ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
  }
  return undefined;
}
