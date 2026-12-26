import type {CustomFieldControlProps} from '@sveltia/cms';

import {basePath} from '../settings';
import {simulationTitles} from '../src/simulations/titles';
import {openSimulationDialog} from './SimulationDialog';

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
  const file = isGenerated ? getAsset?.(name)?.url : undefined;

  const openDialog = async () => {
    const url = file ?? (isSaved ? basePath + name.slice(1) : name);
    const code = await openSimulationDialog(isGenerated ? await (await fetch(url)).text() : '');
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
        {isGenerated && <option value={name}>Saját szimuláció</option>}
      </select>
      <button type="button" className="button" onClick={openDialog}>
        {isGenerated ? '✨ Módosítás' : '✨ Új készítése'}
      </button>
    </div>
  );
}

/** `<title>Rezgő rugó</title>` → `szimulacio-rezgo-rugo.txt` */
function createFileName(code: string): string {
  const title = code.match(/<title>(.*?)<\/title>/)?.[1] ?? '';
  const words = title
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .match(/[a-z0-9]+/g);
  return `${['szimulacio', ...(words ?? [])].join('-')}.txt`;
}
