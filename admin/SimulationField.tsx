import CMS from '@sveltia/cms';
import type {CustomFieldControlProps} from '@sveltia/cms';

import {basePath} from '../settings';
import {getTitle} from '../src/components/simulationPage';
import {openSimulationDialog} from './SimulationDialog';
import {isUsedElsewhere, simulationTitles} from './simulations';

// The CMS renders the form with its own copy of React
const {useEffect, useState} = CMS.React;

/** Choice of a simulation, or a new one made with AI, which is stored as a text file. */
export default function SimulationField({
  value,
  onChange,
  addFile,
  getAsset,
}: CustomFieldControlProps) {
  const name: string = value ?? '';
  const isSaved = name.startsWith('/');
  const url = getAsset?.(name)?.url ?? (isSaved ? basePath + name.slice(1) : name);

  const [code, setCode] = useState('');
  useEffect(() => {
    let isCurrent = true;
    setCode('');
    if (url) {
      fetch(url)
        .then((response) => (response.ok ? response.text() : ''))
        .then((text) => isCurrent && setCode(text));
    }
    return () => {
      isCurrent = false;
    };
  }, [url]);

  const choose = (newName: string) => {
    if (!name.startsWith('blob:') || confirm('Lecseréled az új szimulációt, amit még nem mentettél?')) {
      onChange(newName);
    }
  };

  const openDialog = async () => {
    const newCode = await openSimulationDialog(code);
    if (newCode) {
      // Other lessons keep the old version, because their text belongs to that
      const replace = name.endsWith('.html.txt') && !isUsedElsewhere(name);
      const fileName = replace ? name.split('/').at(-1)! : createFileName(newCode);
      onChange(await addFile(new Blob([newCode], {type: 'text/plain'}), {name: fileName, replace}));
    }
  };

  return (
    <div className="simulation-field">
      <select
        aria-label="Szimuláció"
        value={name}
        onChange={(event) => choose(event.target.value)}>
        <option value="">Válassz, vagy készíts újat!</option>
        {Object.entries(simulationTitles).map(([option, title]) => (
          <option key={option} value={option}>
            {option === name && code ? getTitle(code) : title}
          </option>
        ))}
        {name && !Object.hasOwn(simulationTitles, name) && (
          <option value={name}>{getTitle(code) || 'Saját szimuláció'}</option>
        )}
      </select>
      <button
        type="button"
        className="button"
        disabled={name !== '' && !code}
        onClick={openDialog}>
        {name ? '✨ Módosítás, átnevezés' : '✨ Új készítése'}
      </button>
    </div>
  );
}

/** `Rezgő rugó` → `rezgo-rugo.html.txt`, or `rezgo-rugo-2.html.txt` if the site already has that */
function createFileName(code: string): string {
  const words = getTitle(code)
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .match(/[a-z0-9]+/g);
  const name = words?.join('-') ?? 'szimulacio';
  let fileName = `${name}.html.txt`;
  for (let number = 2; Object.hasOwn(simulationTitles, `/simulations/${fileName}`); number++) {
    fileName = `${name}-${number}.html.txt`;
  }
  return fileName;
}
