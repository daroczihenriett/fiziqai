import {useEffect, useState} from 'react';

import {describeAiError} from './ai';

type AiRequestProps = {
  placeholder: string;
  submitLabel: string;
  /** Requests that can be started with one tap */
  suggestions?: string[];
  onSubmit: (request: string, photos: File[]) => Promise<void>;
};

/** A request to the AI, in words, with photos or both. */
export default function AiRequest({
  placeholder,
  submitLabel,
  suggestions = [],
  onSubmit,
}: AiRequestProps) {
  const [request, setRequest] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const addPhotos = (files: Iterable<File>) => {
    const images = [...files].filter(({type}) => type.startsWith('image/'));
    setPhotos((current) => [...current, ...images]);
  };

  const submit = async (text: string) => {
    setBusy(true);
    setError('');
    try {
      await onSubmit(text, photos);
    } catch (reason) {
      setError(describeAiError(reason));
    }
    setBusy(false);
  };

  return (
    <div className="ai-request">
      <textarea
        rows={2}
        aria-label={placeholder}
        placeholder={placeholder}
        value={request}
        onChange={(event) => setRequest(event.target.value)}
        onPaste={(event) => addPhotos(event.clipboardData.files)}
      />
      {photos.length > 0 && (
        <ul className="photos">
          {photos.map((photo, index) => (
            <li key={index}>
              <Photo file={photo} />
              <button
                type="button"
                aria-label="Kép eltávolítása"
                onClick={() => setPhotos(photos.filter((other) => other !== photo))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="buttons">
        <label className="button">
          Fotó vagy képernyőkép
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => {
              addPhotos(event.target.files ?? []);
              event.target.value = '';
            }}
          />
        </label>
        <button
          type="button"
          className="button primary"
          disabled={busy || (!request.trim() && photos.length === 0)}
          onClick={() => submit(request)}>
          {busy ? 'Dolgozom rajta…' : `✨ ${submitLabel}`}
        </button>
      </div>
      {suggestions.length > 0 && (
        <div className="suggestions">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={busy}
              onClick={() => {
                setRequest(suggestion);
                void submit(suggestion);
              }}>
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <p role="status" className="error">
        {error}
      </p>
    </div>
  );
}

function Photo({file}: {file: File}) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return <img src={url} alt={file.name} />;
}
