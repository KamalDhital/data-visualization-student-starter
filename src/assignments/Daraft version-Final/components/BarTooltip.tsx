// SVG coordinates keep the tooltip aligned when the chart is resized.
export function BarTooltip({ position, industry, value }: {
  position: [number, number];
  industry: string;
  value: string;
}) {
  const x = Math.max(4, Math.min(position[0] + 12, 520 - 204));
  const y = Math.max(4, Math.min(position[1] - 56, 260 - 52));
  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none" aria-hidden="true">
      <rect width={200} height={48} rx={6} fill="#0f172a" opacity={0.95} />
      <text x={10} y={18} fill="white" fontSize={11} fontWeight={700}>{industry}</text>
      <text x={10} y={35} fill="#cbd5e1" fontSize={11}>{value}</text>
    </g>
  );
}
