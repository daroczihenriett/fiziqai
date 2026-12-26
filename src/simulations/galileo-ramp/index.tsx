import clsx from 'clsx';
import {useEffect, useRef, useState} from 'react';

import {
  formatNumber,
  SegmentedControl,
  SimulationFrame,
  Slider,
  Switch,
  useTimer,
} from '@site/src/components/simulation';

import {simulationTitles} from '../titles';
import {enableSound, playBell} from './bellSound';
import styles from './styles.module.css';

// Physics (SI units)
const GRAVITY = 9.81;
const TRACK_LENGTH = 2;
const BELL_NUMBERS = [1, 2, 3, 4, 5];

const layouts = {
  quadratic: 'Négyzetes (t²)',
  even: 'Egyenlő távolság',
};
type Layout = keyof typeof layouts;

function getBellDistance(layout: Layout, bell: number) {
  const ratio = bell / BELL_NUMBERS.length;
  return TRACK_LENGTH * (layout === 'quadratic' ? ratio ** 2 : ratio);
}

/** Solid ball rolling without slipping: part of the energy goes into rotation, hence the 5/7. */
function getAcceleration(angle: number) {
  return (5 / 7) * GRAVITY * Math.sin((angle * Math.PI) / 180);
}

function getTime(distance: number, acceleration: number) {
  return Math.sqrt((2 * distance) / acceleration);
}

// Drawing (SVG units)
const PIXELS_PER_METER = 300;
const TRACK_END = {x: 700, y: 262};
const TRACK_THICKNESS = 22;
const GROUND = 288;
const BALL_RADIUS = 15;
const POST_HEIGHT = 58;
const LEG_DISTANCES = [0.155, 1, 1.8];
const TIMELINE = {start: 100, end: 700, y: 352};

export default function GalileoRamp() {
  const [angle, setAngle] = useState(15);
  const [layout, setLayout] = useState<Layout>('quadratic');
  const [sound, setSound] = useState(true);

  const acceleration = getAcceleration(angle);
  const duration = getTime(TRACK_LENGTH, acceleration);
  const {time, running, toggle, reset} = useTimer(duration);

  const ballDistance = Math.min((acceleration / 2) * time ** 2, TRACK_LENGTH);
  const bells = BELL_NUMBERS.map((number) => {
    const distance = getBellDistance(layout, number);
    const ringTime = getTime(distance, acceleration);
    return {number, distance, ringTime, rung: time >= ringTime};
  });

  const rungCount = bells.filter(({rung}) => rung).length;
  const previousRungCount = useRef(0);
  useEffect(() => {
    if (sound && rungCount > previousRungCount.current) {
      playBell();
    }
    previousRungCount.current = rungCount;
  }, [rungCount, sound]);

  return (
    <SimulationFrame
      title={simulationTitles['galileo-ramp']}
      running={running}
      onToggle={() => {
        enableSound();
        toggle();
      }}
      onReset={reset}
      readouts={[
        {label: 'Gyorsulás', value: `${formatNumber(acceleration, 2)} m/s²`},
        {
          label: 'Időköz',
          value: layout === 'quadratic' ? `${formatNumber(bells[0].ringTime, 2)} s` : 'változó',
        },
        {label: 'Futási idő', value: `${formatNumber(duration, 2)} s`},
      ]}
      controls={
        <>
          <SegmentedControl
            label="Csengők elrendezése"
            options={layouts}
            value={layout}
            onChange={(value) => {
              setLayout(value);
              reset();
            }}
          />
          <Slider
            label="Lejtő hajlásszöge"
            value={angle}
            min={3}
            max={15}
            unit="°"
            onChange={(value) => {
              setAngle(value);
              reset();
            }}
          />
          <Switch label="Csengőhang" checked={sound} onChange={setSound} />
        </>
      }>
      <svg
        viewBox="0 0 800 390"
        role="img"
        aria-label="Lejtőn leguruló golyó, amely öt csengőt szólaltat meg">
        <line className={styles.ground} x1={40} x2={760} y1={GROUND} y2={GROUND} />
        {LEG_DISTANCES.map((distance) => (
          <Leg key={distance} distance={distance} angle={angle} />
        ))}

        {/* Inside this group x runs down along the track, and y = 0 is its surface */}
        <g
          transform={`translate(${TRACK_END.x} ${TRACK_END.y}) rotate(${angle}) translate(${
            -TRACK_LENGTH * PIXELS_PER_METER
          } 0)`}>
          <rect
            className={styles.track}
            x={-24}
            width={TRACK_LENGTH * PIXELS_PER_METER + 48}
            height={TRACK_THICKNESS}
            rx={2}
          />
          {bells.map((bell) => (
            <Bell key={bell.number} {...bell} angle={angle} />
          ))}
          <g
            transform={`translate(${ballDistance * PIXELS_PER_METER} ${-BALL_RADIUS}) rotate(${
              ((ballDistance * PIXELS_PER_METER) / BALL_RADIUS) * (180 / Math.PI)
            })`}>
            <circle className={styles.ball} r={BALL_RADIUS} />
            <circle className={styles.ballMark} cx={BALL_RADIUS / 2} r={3} />
          </g>
        </g>

        <Timeline bells={bells} progress={time / duration} duration={duration} />
      </svg>
    </SimulationFrame>
  );
}

function Leg({distance, angle}: {distance: number; angle: number}) {
  const radians = (angle * Math.PI) / 180;
  const fromEnd = (TRACK_LENGTH - distance) * PIXELS_PER_METER;
  const x = TRACK_END.x - fromEnd * Math.cos(radians);
  const top = TRACK_END.y - fromEnd * Math.sin(radians) + TRACK_THICKNESS / 2;
  return (
    <path
      className={styles.leg}
      d={`M${x - 7} ${top} H${x + 7} L${x + 11} ${GROUND} H${x - 11} Z`}
    />
  );
}

type BellProps = {
  number: number;
  distance: number;
  rung: boolean;
  angle: number;
};

function Bell({number, distance, rung, angle}: BellProps) {
  const x = distance * PIXELS_PER_METER;
  return (
    <>
      <line className={styles.post} x1={x} x2={x} y1={0} y2={-POST_HEIGHT} />
      {/* The bell and the labels stay upright on the tilted track */}
      <g transform={`translate(${x} ${-POST_HEIGHT}) rotate(${-angle})`}>
        <text y={-14} textAnchor="middle">
          {number}
        </text>
        <g className={clsx(styles.bell, rung && styles.rung)}>
          <circle cy={21} r={3} />
          <path d="M-11 19 C-6 14 -8 0 0 0 C8 0 6 14 11 19 Z" />
        </g>
      </g>
      <line
        className={styles.tick}
        x1={x}
        x2={x}
        y1={TRACK_THICKNESS}
        y2={TRACK_THICKNESS + 7}
      />
      <g transform={`translate(${x} ${TRACK_THICKNESS + 8}) rotate(${-angle})`}>
        <text className={styles.distance} y={16} textAnchor="middle">
          {formatNumber(distance, 2)}
          <tspan className={styles.unit}> m</tspan>
        </text>
      </g>
    </>
  );
}

type TimelineProps = {
  bells: {number: number; ringTime: number; rung: boolean}[];
  progress: number;
  duration: number;
};

/** Shows the rhythm of the bells, so that it can also be seen, not just heard. */
function Timeline({bells, progress, duration}: TimelineProps) {
  const {start, end, y} = TIMELINE;
  const getX = (ratio: number) => start + ratio * (end - start);
  return (
    <g>
      <text x={start - 24} y={y} dy="0.35em" textAnchor="end">
        ritmus
      </text>
      <line className={styles.timeline} x1={start} x2={end} y1={y} y2={y} />
      <line className={styles.elapsed} x1={start} x2={getX(progress)} y1={y} y2={y} />
      {bells.map(({number, ringTime, rung}) => (
        <circle
          key={number}
          className={clsx(styles.beat, rung && styles.beatRung)}
          cx={getX(ringTime / duration)}
          cy={y}
          r={8}
        />
      ))}
    </g>
  );
}
