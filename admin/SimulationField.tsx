import CMS from '@sveltia/cms';
import type {CustomFieldControlProps} from '@sveltia/cms';

import {basePath} from '../settings';
import {getTitle} from '../src/components/simulation/generatedPage';
import {simulationTitles} from '../src/simulations/titles';
import {openSimulationDialog} from './SimulationDialog';

// The CMS renders the form with its own copy of React
const {useEffect, useState} = CMS.React;

/** Choice of a ready simulation, or a new one made with AI, which is stored as a text file. */
export default function SimulationField({
  value,
  onChange,
  addFile,
  getAsset,
}: CustomFieldControlProps) {
  const name: string = value ?? '';
  const isGenerated = name !== '' && !Object.hasOwn(simulationTitles, name);
  const isSaved = isGenerated && !name.startsWith('blob:');
  const url = getAsset?.(name)?.url ?? (isSaved ? basePath + name.slice(1) : name);

  const [current, setCurrent] = useState('');
  useEffect(() => {
    setCurrent('');
    if (isGenerated) {
      fetch(url)
        .then((response) => (response.ok ? response.text() : ''))
        .then(setCurrent);
    }
  }, [isGenerated, url]);

  const openDialog = async () => {
    const code = await openSimulationDialog(current);
    if (code) {
      const fileName = isSaved ? name.split('/').at(-1)! : createFileName(code);
      const text = new Blob([code], {type: 'text/plain'});
      onChange(await addFile(text, {name: fileName, replace: isSaved}));
    }
  };

  return (
    <div className="simulation-field">
      <select
        aria-label="Szimuláció"
        value={name}
        onChange={(event) => onChange(event.target.value)}>
        <option value="">Válassz a kész szimulációk közül!</option>
        {Object.entries(simulationTitles).map(([option, title]) => (
          <option key={option} value={option}>
            {title}
          </option>
        ))}
        {isGenerated && <option value={name}>{getTitle(current) || 'Saját szimuláció'}</option>}
      </select>
      <button
        type="button"
        className="button"
        disabled={isGenerated && !current}
        onClick={openDialog}>
        {isGenerated ? '✨ Módosítás, átnevezés' : '✨ Új készítése'}
      </button>
    </div>
  );
}

/** `Rezgő rugó` → `rezgo-rugo.txt` */
function createFileName(code: string): string {
  const words = getTitle(code)
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .match(/[a-z0-9]+/g);
  return `${words?.join('-') ?? 'szimulacio'}.txt`;
}
