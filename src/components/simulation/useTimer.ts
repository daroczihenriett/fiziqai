import {useEffect, useState} from 'react';

/** Simulation clock: `time` runs from 0 to `duration` in real seconds. */
export function useTimer(duration: number) {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    let previous = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = (now - previous) / 1000;
      previous = now;
      setTime((current) => Math.min(current + elapsed, duration));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running, duration]);

  const finished = time >= duration;
  useEffect(() => {
    if (finished) {
      setRunning(false);
    }
  }, [finished]);

  return {
    time,
    running,
    toggle: () => {
      if (finished) {
        setTime(0);
      }
      setRunning(!running);
    },
    reset: () => {
      setTime(0);
      setRunning(false);
    },
  };
}
