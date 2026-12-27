/** Messages from the page in the frame */
export type PageMessage =
  | {type: 'height'; height: number}
  | {type: 'error'; error: string}
  | {type: 'touch'};

const titlePattern = /<title>(.*?)<\/title>/s;

/** The name of a simulation, which is in its code */
export function getTitle(code: string): string {
  const title = code.match(titlePattern)?.[1] ?? '';
  return title.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').trim();
}

export function setTitle(code: string, title: string): string {
  const text = title.trim().replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return `<title>${text}</title>${code.replace(titlePattern, '')}`;
}

/** The colours that a simulation can use, with the variables of the site they come from */
const colorSources = {
  '--text': '--ifm-font-color-base',
  '--muted': '--site-text-muted',
  '--border': '--site-border',
  '--surface': '--site-surface',
  '--background': '--ifm-background-color',
  '--primary': '--ifm-color-primary',
  '--series-1': '--site-series-1',
  '--series-2': '--site-series-2',
  '--series-3': '--site-series-3',
};

/** The current colours, which are different in dark mode */
export function getColors(): Record<string, string> {
  const site = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    Object.entries(colorSources).map(([name, source]) => [name, site.getPropertyValue(source)]),
  );
}

// The frame is as tall as the page in it. A scrollbar would make the page narrower, so its drawing
// shorter, and the frame would be sized to that, leaving no room for the page without the scrollbar.
const styles = `
html { scrollbar-width: none; }
body { display: flow-root; margin: 0; padding: 12px 20px 16px; color: var(--text); background: var(--surface); font: 17px / 1.5 system-ui, sans-serif; }
svg, canvas { display: block; width: 100%; }
p { margin: 8px 0; }
button { min-height: 42px; padding: 6px 20px; border: 1px solid var(--primary); border-radius: 8px; background: transparent; color: var(--primary); font: inherit; font-weight: 600; cursor: pointer; }
button:first-of-type { background: var(--primary); color: var(--background); }
input[type=range] { display: block; width: 100%; height: 32px; accent-color: var(--primary); }
select { display: block; min-height: 42px; padding: 0 10px; border: 1px solid var(--muted); border-radius: 8px; background: var(--background); color: var(--text); font: inherit; }
input[type=checkbox] { width: 18px; height: 18px; accent-color: var(--primary); vertical-align: -3px; }
:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 8px 24px; margin: 12px 0; }
.buttons { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
.readouts { display: flex; flex-wrap: wrap; gap: 8px 32px; margin: 12px 0; }
.readouts dt { color: var(--muted); font-size: 15px; }
.readouts dd { margin: 0; font-weight: 700; }
`;

// The policy below does not cover WebRTC. A hostile code can still get around this in a frame within
// the frame, or with a prerender link, so nothing secret may ever get into a simulation.
const script = `
delete window.RTCPeerConnection;
delete window.webkitRTCPeerConnection;
const send = (message) => parent.postMessage(message, '*');
addEventListener('error', ({message}) => send({type: 'error', error: message}));
addEventListener('unhandledrejection', ({reason}) => send({type: 'error', error: String(reason)}));
addEventListener('pointerdown', () => send({type: 'touch'}));
addEventListener('message', ({data}) => {
  for (const [name, color] of Object.entries(data)) document.documentElement.style.setProperty(name, color);
});
new ResizeObserver(() => send({type: 'height', height: document.body.offsetHeight})).observe(document.body);
`;

/**
 * A whole page around the code of the simulation. The policy blocks files and requests, and the one
 * in docusaurus.config.ts keeps the frame from going to another page.
 */
export function createPage(code: string): string {
  const colors = Object.entries(getColors()).map(([name, color]) => `${name}: ${color};`);
  return `<!doctype html>
<html lang="hu" style="${colors.join(' ')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<style>${styles}</style>
</head>
<body><script>${script}</script>
${code}
</body>
</html>`;
}
