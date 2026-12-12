import { brushY, type D3BrushEvent } from 'd3-brush';
import { select, pointer } from 'd3-selection';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { ScaleBand } from 'd3-scale';

export function barBounds(yScale: ScaleBand<string>, industry: string) {
  const height = Math.min(yScale.bandwidth(), 20);
  const top = (yScale(industry) ?? 0) + (yScale.bandwidth() - height) / 2;
  return { top, height };
}

// The brush selects rows vertically; hovering continues to work on its overlay.
export function useBarBrush(industries: string[], yScale: ScaleBand<string>, left: number, right: number) {
  const brushRef = useRef<SVGGElement>(null);
  const [selection, setSelection] = useState<[number, number] | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [position, setPosition] = useState<[number, number]>([0, 0]);
  const industryKey = JSON.stringify(industries);

  useEffect(() => {
    if (!brushRef.current) return;
    const brush = brushY<unknown>()
      .extent([[left, 18], [right, 242]])
      .on('brush end', (event: D3BrushEvent<unknown>) => {
        setSelection(event.selection as [number, number] | null);
      });
    const group = select(brushRef.current);
    group.call(brush);
    setSelection(null);
    return () => { group.on('.brush', null).selectAll('*').remove(); };
  }, [industryKey, left, right]);

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const [x, y] = pointer(event.nativeEvent, event.currentTarget);
    setPosition([x, y]);
    setHovered(industries.find((industry) => {
      const { top, height } = barBounds(yScale, industry);
      return y >= top && y <= top + height;
    }) ?? null);
  }

  function opacity(industry: string) {
    const { top, height } = barBounds(yScale, industry);
    const inSelection = !selection || (top + height >= selection[0] && top <= selection[1]);
    return inSelection && (!hovered || hovered === industry) ? 1 : 0.2;
  }

  function clear() {
    if (brushRef.current) select(brushRef.current).call(brushY<unknown>().move, null);
    setHovered(null);
  }

  return { brushRef, onPointerMove, onPointerLeave: () => setHovered(null), opacity, clear, selection, hovered, position };
}
