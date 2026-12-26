import {scaleLinear} from 'd3-scale';
import {area, curveLinear, curveMonotoneX} from 'd3-shape';
import {useState, type PointerEvent, type ReactNode} from 'react';

import {formatNumber} from '@site/src/components/formatNumber';

import styles from './Chart.module.css';

export type ChartData = {
  /** Name of the horizontal axis, then the name of each line */
  columns: string[];
  /** Rows of the table: the horizontal position, then the value of each line */
  points: number[][];
};

type ChartProps = {
  title: string;
  /** ChartData as JSON */
  data: string;
  /** Smooth curve instead of straight segments */
  smooth?: 'yes';
  /** Shaded area under the lines */
  area?: 'yes';
  /** The original table */
  children: ReactNode;
};

const width = 640;
const height = 340;
const margin = {top: 44, right: 24, bottom: 56, left: 84};
const colors = ['var(--site-series-1)', 'var(--site-series-2)', 'var(--site-series-3)'];

export default function Chart({title, data, smooth, area: shaded, children}: ChartProps) {
  const [hovered, setHovered] = useState<number[]>();
  const {columns, points}: ChartData = JSON.parse(data);
  const [xName, ...lineNames] = columns;

  const positions = points.map(([position]) => position);
  const values = points.flatMap(([, ...rowValues]) => rowValues);
  const x = scaleLinear()
    .domain([Math.min(0, ...positions), Math.max(...positions)])
    .range([margin.left, width - margin.right]);
  const y = scaleLinear()
    .domain([Math.min(0, ...values), Math.max(0, ...values)])
    .nice(5)
    .range([height - margin.bottom, margin.top]);

  const drawArea = (column: number) =>
    area<number[]>()
      .x((point) => x(point[0]))
      .y0(y(0))
      .y1((point) => y(point[column]))
      .curve(smooth ? curveMonotoneX : curveLinear);

  const selectNearestPoint = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const pointer = x.invert(((event.clientX - box.left) / box.width) * width);
    const distance = (point: number[]) => Math.abs(point[0] - pointer);
    setHovered(points.reduce((best, point) => (distance(point) < distance(best) ? point : best)));
  };

  return (
    <figure className={styles.chart}>
      {title && <figcaption>{title}</figcaption>}
      <div className={styles.plot}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Grafikon: ${title || columns.join(', ')}`}
          onPointerMove={selectNearestPoint}
          onPointerDown={selectNearestPoint}
          onPointerCancel={() => setHovered(undefined)}
          onPointerLeave={(event) => event.pointerType === 'mouse' && setHovered(undefined)}>
          {y.ticks(5).map((tick) => (
            <g key={tick}>
              <line
                className={tick === 0 ? styles.axis : styles.grid}
                x1={margin.left}
                x2={width - margin.right}
                y1={y(tick)}
                y2={y(tick)}
              />
              <text x={margin.left - 10} y={y(tick)} dy="0.35em" textAnchor="end">
                {formatNumber(tick)}
              </text>
            </g>
          ))}
          {x.ticks(6).map((tick) => (
            <text key={tick} x={x(tick)} y={height - margin.bottom + 22} textAnchor="middle">
              {formatNumber(tick)}
            </text>
          ))}
          <text className={styles.axisName} x={width - margin.right} y={height - 8} textAnchor="end">
            {xName}
          </text>
          {lineNames.length === 1 && (
            <text className={styles.axisName} x={8} y={20}>
              {lineNames[0]}
            </text>
          )}

          {hovered && (
            <line
              className={styles.crosshair}
              x1={x(hovered[0])}
              x2={x(hovered[0])}
              y1={margin.top}
              y2={height - margin.bottom}
            />
          )}
          {lineNames.map((name, index) => (
            <g key={name}>
              {shaded && (
                <path
                  className={styles.area}
                  d={drawArea(index + 1)(points) ?? undefined}
                  fill={colors[index]}
                />
              )}
              <path
                className={styles.line}
                d={drawArea(index + 1).lineY1()(points) ?? undefined}
                stroke={colors[index]}
              />
              {points.map((point, row) => (
                <circle
                  key={row}
                  className={styles.point}
                  cx={x(point[0])}
                  cy={y(point[index + 1])}
                  r={point[0] === hovered?.[0] ? 7 : 5}
                  fill={colors[index]}
                />
              ))}
            </g>
          ))}
        </svg>
        {hovered && (
          <div
            className={styles.tooltip}
            style={{
              left: `${(x(hovered[0]) / width) * 100}%`,
              translate: x(hovered[0]) > width / 2 ? 'calc(-100% - 12px)' : '12px',
            }}>
            {columns.map((name, index) => (
              <div key={name}>
                {name}: <strong>{formatNumber(hovered[index])}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
      {lineNames.length > 1 && (
        <ul className={styles.legend}>
          {lineNames.map((name, index) => (
            <li key={name}>
              <span style={{background: colors[index]}} />
              {name}
            </li>
          ))}
        </ul>
      )}
      <details>
        <summary>Adatok táblázatban</summary>
        {children}
      </details>
    </figure>
  );
}
