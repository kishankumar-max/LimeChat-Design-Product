import { useState } from 'react';
import { NativeSelect } from '../Select';
import { GRANULARITIES, type Granularity, type Trend } from '../../data/analyticsDemo';

const TYPES = ['Line graph', 'Area'] as const;
type ChartType = (typeof TYPES)[number];

const WIDTH = 700;
const HEIGHT = 200;
const STEPS = 6;

/** A smooth path through the points. Level tangents at each point, so it never overshoots a value. */
function curve(values: number[], max: number) {
  const slot = WIDTH / values.length;
  const points = values.map((v, i) => [slot * (i + 0.5), HEIGHT - (v / max) * HEIGHT]);
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M${x},${y}`;
      const [px, py] = points[i - 1];
      const mid = (px + x) / 2;
      return `C${mid},${py} ${mid},${y} ${x},${y}`;
    })
    .join(' ');
}

interface TrendChartProps {
  /** Names the chart for screen readers. */
  title: string;
  data: (granularity: Granularity) => Trend;
  defaultType: ChartType;
}

export function TrendChart({ title, data, defaultType }: TrendChartProps) {
  const [granularity, setGranularity] = useState<Granularity>('Day');
  const [type, setType] = useState<ChartType>(defaultType);
  const { labels, series } = data(granularity);
  const max = Math.max(1, Math.ceil(Math.max(...series.flatMap((s) => s.values)) / STEPS)) * STEPS;
  const ticks = Array.from({ length: STEPS + 1 }, (_, i) => (max / STEPS) * (STEPS - i));
  const slot = WIDTH / labels.length;

  const axis = (
    <div className="lc-an__yaxis" aria-hidden="true">
      {ticks.map((t) => (
        <span key={t}>{String(t).padStart(2, '0')}</span>
      ))}
    </div>
  );

  return (
    <div className="lc-an__chart">
      <div className="lc-an__chart-bar">
        <ul className="lc-an__legend">
          {series.map((s) => (
            <li key={s.name} data-tone={s.tone}>
              {s.name}
            </li>
          ))}
        </ul>
        <label className="lc-an__control">
          Granularity
          <NativeSelect data={GRANULARITIES} value={granularity} onChange={(e) => setGranularity(e.currentTarget.value as Granularity)} />
        </label>
        <label className="lc-an__control">
          Type
          <NativeSelect data={[...TYPES]} value={type} onChange={(e) => setType(e.currentTarget.value as ChartType)} />
        </label>
      </div>

      <div className="lc-an__plot">
        {axis}
        {/* Stretched to fit its box; strokes keep their width. The table below carries the values. */}
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" role="img" aria-label={`${title}, ${type.toLowerCase()}`}>
          {ticks.map((t) => {
            const y = HEIGHT - (t / max) * HEIGHT;
            return <line key={t} className="lc-an__grid" x1={0} x2={WIDTH} y1={y} y2={y} />;
          })}
          {series.map((s) => (
            <g key={s.name} data-tone={s.tone}>
              {type === 'Area' && (
                <path className="lc-an__area" d={`${curve(s.values, max)} L${WIDTH - slot / 2},${HEIGHT} L${slot / 2},${HEIGHT} Z`} />
              )}
              <path className="lc-an__line" d={curve(s.values, max)} />
            </g>
          ))}
        </svg>
        {axis}
      </div>
      <div className="lc-an__xaxis" aria-hidden="true">
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <table className="lc-an__sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">{granularity}</th>
            {series.map((s) => (
              <th key={s.name} scope="col">
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, i) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {series.map((s) => (
                <td key={s.name}>{s.values[i]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
