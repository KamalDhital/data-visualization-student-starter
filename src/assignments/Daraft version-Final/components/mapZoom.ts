import { pointer, select } from 'd3-selection';
import { zoom } from 'd3-zoom';

export const MAP_WIDTH = 1180;
export const MAP_HEIGHT = 574;

export function attachMapZoom(element: SVGSVGElement) {
  const behavior = zoom<SVGSVGElement, unknown>()
    .extent([
      [0, 0],
      [MAP_WIDTH, MAP_HEIGHT],
    ])
    .translateExtent([
      [0, 0],
      [MAP_WIDTH, MAP_HEIGHT],
    ])
    .scaleExtent([1, 8])
    .touchable(() => true)
    .clickDistance(5)
    .filter((event) => {
      // Wheel events are not mouse-button presses; some devices report button = -1.
      if (event.type !== 'wheel' && (event.ctrlKey || event.button)) return false;
      const [x, y] = pointer(event.touches?.[0] ?? event, element);
      return x >= 0 && x <= MAP_WIDTH && y >= 0 && y <= MAP_HEIGHT;
    });
  const viewport = select(element).call(behavior);
  const wheel = viewport.on('wheel.zoom');
  // Capture wheel input before child layers and prevent page scrolling during zoom.
  if (wheel) viewport.on('wheel.zoom', wheel, { capture: true, passive: false });
  return behavior;
}
