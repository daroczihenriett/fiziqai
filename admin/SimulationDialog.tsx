import {useEffect, useState} from 'react';

import {getTitle, setTitle} from '../src/components/simulationPage';
import {writeSimulation} from './ai';
import AiRequest from './AiRequest';
import LessonFrame from './LessonFrame';
import {openDialog} from './openDialog';

/** Makes a simulation with AI, or a new version of `code`. Resolves to its code. */
export function openSimulationDialog(code: string): Promise<string | null> {
  return openDialog((close) => <SimulationDialog original={code} onClose={close} />);
}

type SimulationDialogProps = {
  original: string;
  onClose: (code: string | null) => void;
};

function SimulationDialog({original, onClose}: SimulationDialogProps) {
  const [code, setCode] = useState(original);
  const [name, setName] = useState(getTitle(original));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    setError('');
    const objectUrl = code && URL.createObjectURL(new Blob([code]));
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [code]);

  // An empty name leaves the last one
  const namedCode = code && name.trim() ? setTitle(code, name) : code;
  return (
    <>
      <h2>{original ? 'Szimuláció módosítása' : 'Új szimuláció'}</h2>
      <AiRequest
        placeholder={
          code
            ? 'Mit változtassak rajta? Például: legyen lassabb, és mutassa a sebességet is'
            : 'Mit mutasson, és mit lehessen állítani rajta? Például: rugón rezgő test, állítható tömeggel'
        }
        submitLabel={code ? 'Átalakítás' : 'Elkészítés'}
        suggestions={error ? ['Javítsd ki a hibát!'] : []}
        onSubmit={async (request, photos) => {
          const errorNote = error && `\n\nIt stopped with this error: ${error}`;
          setBusy(true);
          try {
            const newCode = await writeSimulation(code, request + errorNote, photos);
            setCode(newCode);
            setName(getTitle(newCode));
          } finally {
            setBusy(false);
          }
        }}
      />
      <p className="hint">Egy szimuláció általában fél-egy perc alatt készül el.</p>
      {url && (
        <>
          <label className="name">
            A szimuláció neve
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => setCode(namedCode)}
            />
          </label>
          <h3>Próbáld ki!</h3>
          <LessonFrame title="A szimuláció" body={`::simulation[${url}]`} onSimulationError={setError} />
        </>
      )}
      {error && <p className="error">Ez a szimuláció hibásan működik. Kérd meg az AI-t, hogy javítsa ki!</p>}
      <footer className="buttons">
        <button
          type="button"
          className="button cancel"
          onClick={() => {
            if (namedCode === original || confirm('Elveted, amit most készítettél?')) {
              onClose(null);
            }
          }}>
          Mégse
        </button>
        <button
          type="button"
          className="button primary"
          disabled={busy || namedCode === original}
          onClick={() => onClose(namedCode)}>
          {original ? 'Csere erre' : 'Beszúrás'}
        </button>
      </footer>
    </>
  );
}
