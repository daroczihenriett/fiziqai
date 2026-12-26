let audio: AudioContext | undefined;

/** Browsers only allow sound after a click, so this has to be called from the start button. */
export function enableSound() {
  audio ??= new AudioContext();
  void audio.resume();
}

/** A bell is a few inharmonic overtones that fade out, the higher ones faster. */
export function playBell() {
  if (!audio) {
    return;
  }
  const start = audio.currentTime;
  const overtones = [
    {frequency: 1320, volume: 0.2, length: 0.9},
    {frequency: 3640, volume: 0.1, length: 0.4},
    {frequency: 7130, volume: 0.05, length: 0.2},
  ];
  for (const {frequency, volume, length} of overtones) {
    const oscillator = new OscillatorNode(audio, {frequency});
    const gain = new GainNode(audio, {gain: volume});
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }
}
