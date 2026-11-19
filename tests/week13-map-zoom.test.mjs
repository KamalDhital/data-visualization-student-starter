import assert from 'node:assert/strict';
import { test } from 'node:test';
import { select } from 'd3-selection';
import { zoomIdentity } from 'd3-zoom';
import { attachMapZoom } from '../src/assignments/week-13/components/mapZoom.ts';

// A DOM event target with the geometry/style interfaces used by D3.
// Dispatch wheel events through D3's registered listener rather than calling scaleBy.
class MapSurface extends EventTarget {
  clientLeft = 0;
  clientTop = 0;
  style = { setProperty() {} };
  wheelOptions;
  getBoundingClientRect() { return { left: 0, top: 0 }; }
  addEventListener(type, listener, options) {
    if (type === 'wheel') this.wheelOptions = options;
    super.addEventListener(type, listener, options);
  }
}

function wheel(surface, overrides = {}) {
  const event = new Event('wheel', { cancelable: true, bubbles: true });
  Object.assign(event, {
    clientX: 590, clientY: 315, deltaY: -120, deltaMode: 0,
    ctrlKey: false, button: 0, ...overrides,
  });
  surface.dispatchEvent(event);
  return event;
}

test('mouse and trackpad wheel events zoom and prevent page scrolling', async () => {
  const surface = new MapSurface();
  let rendered;
  const behavior = attachMapZoom(surface).on('zoom', (event) => { rendered = event.transform; });
  assert.deepEqual(surface.wheelOptions, { capture: true, passive: false });

  assert.equal(wheel(surface).defaultPrevented, true);
  assert.ok(rendered.k > 1);
  const enlarged = rendered.k;
  wheel(surface, { deltaY: 60 });
  assert.ok(rendered.k < enlarged);

  select(surface).call(behavior.transform, zoomIdentity);
  assert.equal(wheel(surface, { button: -1 }).defaultPrevented, true);
  assert.ok(rendered.k > 1, 'wheel events do not require a pressed mouse button');

  select(surface).call(behavior.transform, zoomIdentity);
  wheel(surface, { deltaY: -5, ctrlKey: true });
  assert.ok(rendered.k > 1, 'trackpad pinch events represented as Ctrl+wheel zoom');
  wheel(surface, { deltaY: -100000 });
  assert.equal(rendered.k, 8);
  wheel(surface, { deltaY: 100000 });
  assert.equal(rendered.k, 1);
  assert.ok(Number.isFinite(rendered.x) && Number.isFinite(rendered.y));
  await new Promise((resolve) => setTimeout(resolve, 180));
  select(surface).on('.zoom', null);
});

test('wheel events over the legend leave page scrolling available', () => {
  const surface = new MapSurface();
  attachMapZoom(surface);
  const event = wheel(surface, { clientY: 642 });
  assert.equal(event.defaultPrevented, false);
  assert.equal(surface.__zoom.k, 1);
  select(surface).on('.zoom', null);
});
