import { max } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import { formatPercent } from '../format';
import type { IndustryDatum } from '../types';
import { Card } from './Card';
import { barBounds, useBarBrush } from './useBarBrush';
import { BarTooltip } from './BarTooltip';

// Ranked bar chart comparing industries by average AI adoption.
export function IndustryComparison({ data }: { data: IndustryDatum[] }) {
  const width = 520;
  const height = 260;

  // Show the top industries so the chart stays readable in a dashboard card.
  const sorted = [...data].sort((a, b) => b.adoption - a.adoption).slice(0, 8);

  // Horizontal bars use length, the most precise encoding here, for adoption rate.
  const xScale = scaleLinear()
    .domain([0, max(sorted, (datum) => datum.adoption) ?? 100])
    .nice()
    .range([128, width - 28]);
  const yScale = scaleBand<string>()
    .domain(sorted.map((datum) => datum.industry))
    .range([24, height - 24])
    .padding(0.28);
  const interaction = useBarBrush(sorted.map((datum) => datum.industry), yScale, 128, width - 28);

  return (
    <Card className="min-w-0" title="Industry Comparison">
      <div className="flex items-center justify-between gap-2 px-4 pt-3 text-xs text-slate-600">
        <span>Hover to highlight; drag over bars to select industries.</span>
      </div>
      <svg
        className="aspect-[520/260] h-auto min-h-56 w-full"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        onPointerMove={interaction.onPointerMove}
        onPointerLeave={interaction.onPointerLeave}
      >
        <title>Ranked industry comparison by AI adoption</title>
        {/* Each group draws one industry label, bar, and value label. */}
        {sorted.map((datum) => (
          <g key={datum.industry} opacity={interaction.opacity(datum.industry)} style={{ transition: 'opacity 150ms' }}>
            <text
              x={16}
              y={(yScale(datum.industry) ?? 0) + yScale.bandwidth() / 2 + 4}
              className="fill-slate-600 text-[11px]"
            >
              {datum.industry}
            </text>
            <rect
              x={128}
              y={barBounds(yScale, datum.industry).top}
              width={xScale(datum.adoption) - 128}
              height={barBounds(yScale, datum.industry).height}
              rx={4}
              fill="#0f766e"
            />
            <text
              x={xScale(datum.adoption) + 8}
              y={(yScale(datum.industry) ?? 0) + yScale.bandwidth() / 2 + 4}
              className="fill-slate-500 text-[11px]"
            >
              {formatPercent(datum.adoption)}
            </text>
          </g>
        ))}
        <g ref={interaction.brushRef} />
        {interaction.hovered && (() => {
          const datum = sorted.find((item) => item.industry === interaction.hovered);
          return datum ? <BarTooltip position={interaction.position} industry={datum.industry} value={`AI adoption: ${formatPercent(datum.adoption)}`} /> : null;
        })()}
      </svg>
    </Card>
  );
}
