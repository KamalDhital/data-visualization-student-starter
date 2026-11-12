import { useEffect, useId, useMemo, useState } from 'react';
import { scaleLog } from 'd3-scale';
import { area, line, curveMonotoneX } from 'd3-shape';
import { useDimensions } from '../week-01/useDimensions';
import {
  compactCurrency,
  currency,
  density,
  loadHousingData,
  summarizeYears,
} from './housingMarketModel';
import type { HousingData } from './housingMarketModel';

export function HousingMarketExplorer() {
  // Keep the loaded CSV separate from controls so filtering does not refetch the file.
  const [data, setData] = useState<HousingData | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0); // Incrementing this triggers a new load attempt.
  const [state, setState] = useState('');
  const [bandwidth, setBandwidth] = useState(0.06);
  const [showMedians, setShowMedians] = useState(true);
  // selectedYear persists after a click; hoverYear temporarily previews hover or keyboard focus.
  const [selectedYear, setSelectedYear] = useState(2026);
  const [hoverYear, setHoverYear] = useState<number | null>(null);
  // Attach ref to the chart container to measure its available width with ResizeObserver.
  const { ref, dimensions } = useDimensions();
  // Unique IDs connect the SVG to its screen-reader title and description.
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    // Cancel obsolete requests on unmount/retry; intentional cancellation is not an error.
    const controller = new AbortController();
    loadHousingData(controller.signal)
      .then(setData)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setError(reason instanceof Error ? reason.message : 'Could not load housing data.');
      });
    return () => controller.abort();
  }, [attempt]);

  // Derive dropdown options and yearly statistics only when their inputs change.
  const states = useMemo(
    () =>
      data ? [...new Set(data.metros.map((metro) => metro.state).filter(Boolean))].sort() : [],
    [data],
  );
  const years = useMemo(() => (data ? summarizeYears(data, state) : []), [data, state]);
  // Density calculations are independent of hover state and chart width, so cache them.
  const curves = useMemo(() => {
    const values = years.flatMap((year) => year.values);
    if (!values.length) return null;
    // Pad the shared log-price domain to leave space for the smoothed tails.
    const lo = Math.log10(Math.min(...values)) - 0.2;
    const hi = Math.log10(Math.max(...values)) + 0.2;
    // Evaluate every year at the same 180 log-spaced positions for a consistent comparison.
    const grid = Array.from({ length: 180 }, (_, index) => lo + ((hi - lo) * index) / 179);
    const ridges = years.map((year) => ({
      ...year,
      points: density(year.values, grid, bandwidth).map((value, index) => ({
        price: 10 ** grid[index], // Convert back to dollars for the D3 logarithmic scale.
        value,
      })),
    }));
    return {
      domain: [10 ** lo, 10 ** hi],
      ridges,
      // One height scale for all years preserves differences in concentration.
      maxDensity: Math.max(...ridges.flatMap((ridge) => ridge.points.map((point) => point.value))),
    };
  }, [years, bandwidth]);

  // Preview takes priority; fall back to the latest sample if a filter removes the chosen year.
  const active = years.find((year) => year.year === (hoverYear ?? selectedYear)) ?? years.at(-1);
  const first = years[0];
  const last = years.at(-1);
  // Compare cross-sectional medians, rather than tracking appreciation for matched metros.
  const growth = first && last ? (last.median / first.median - 1) * 100 : 0;
  // Keep labels readable on narrow screens by allowing the chart container to scroll.
  const width = Math.max(620, dimensions.width);
  const height = 620;
  // Extra top space prevents the newest ridge's peak from being clipped.
  const margin = { left: 62, right: 28, top: 100, bottom: 62 };
  const plotWidth = width - margin.left - margin.right;
  const bottom = height - margin.bottom;
  const rowGap = (bottom - margin.top) / Math.max(1, years.length - 1);
  const ridgeHeight = 90;
  // Map dollar values to SVG pixels; equal distances represent equal price ratios.
  const x = scaleLog()
    .domain(curves?.domain ?? [20000, 2000000])
    .range([margin.left, width - margin.right]);
  const ticks = [10000, 20000, 50000, 100000, 200000, 500000, 1000000, 2000000, 5000000].filter(
    (value) => value >= x.domain()[0] && value <= x.domain()[1],
  );

  // Tailwind styles live in JSX. [&_...] targets descendants; max-[...] handles breakpoints.
  return (
    <main className="h-full w-full overflow-y-auto bg-[#f3f6fb] p-8 text-[#24354e] [font-family:Inter,'Segoe_UI',sans-serif] max-[1150px]:p-[22px] max-[700px]:p-4 [&_:focus-visible]:outline-[3px] [&_:focus-visible]:outline-[#e99b24] [&_:focus-visible]:outline-offset-3 [&_button]:cursor-pointer [&_button]:rounded-[7px] [&_button]:border [&_button]:border-[#cbd6e6] [&_button]:bg-white [&_button]:px-3.5 [&_button]:py-[9px] [&_button]:text-[13px] [&_button]:text-[#25436b] [&_button:hover]:bg-[#e6efff] [&_a]:text-[#245fbe] [&_a]:underline [&_a]:underline-offset-2">
      <header className="mb-6 [&_h1]:mt-[7px] [&_h1]:mb-[9px] [&_h1]:text-[clamp(25px,3vw,36px)] [&_h1]:leading-[1.2] [&_h1]:font-[750] [&_h1]:tracking-[-0.035em] [&_h1]:text-[#142b4d] [&_p]:max-w-[780px] [&_p]:text-sm [&_p]:leading-[1.7] [&_p]:text-[#5f7089]">
        <div className="text-[11px] font-bold tracking-[0.13em] text-[#537096]">
          WEEK 12 - HOUSING MARKET ANALYST
        </div>
        <h1>Distribution of Metro Prices</h1>
        <p>
          How have typical home values shifted across US metros? Compare the shape, spread, and
          middle of the market over time.
        </p>
      </header>

      {error ? (
        <div className="rounded-xl border border-[#dde5f0] bg-white p-10" role="alert">
          <p>{error}</p>
          <button
            onClick={() => {
              setError('');
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : !data ? (
        <div className="rounded-xl border border-[#dde5f0] bg-white p-10" role="status">
          Loading metro home values…
        </div>
      ) : (
        <>
          {/* Controls update local state; the memoized samples and curves update from it. */}
          <section
            className="mb-[22px] flex flex-wrap items-end gap-5 [&_label]:flex [&_label]:gap-1.5 [&_label]:text-xs [&_label]:font-[650] [&_select]:min-w-40 [&_select]:rounded-[7px] [&_select]:border [&_select]:border-[#cbd6e6] [&_select]:bg-white [&_select]:py-[9px] [&_select]:pr-[30px] [&_select]:pl-[11px] [&_select]:text-[13px] [&_select]:text-[#203a61]"
            aria-label="Chart controls"
          >
            <label className="flex-col">
              Metro state
              <select
                value={state}
                onChange={(event) => {
                  setState(event.target.value);
                  setHoverYear(null);
                }}
              >
                <option value="">All US metros</option>
                {states.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex-col">
              Smoothing
              <select
                value={bandwidth}
                onChange={(event) => setBandwidth(Number(event.target.value))}
              >
                <option value={0.04}>Fine · 0.04</option>
                <option value={0.06}>Original · 0.06</option>
                <option value={0.1}>Smooth · 0.10</option>
              </select>
            </label>
            <label className="flex-row items-center self-center gap-2! pt-[19px] [&_input]:accent-[#2563eb]">
              <input
                type="checkbox"
                checked={showMedians}
                onChange={(event) => setShowMedians(event.target.checked)}
              />
              Show median markers
            </label>
            <button
              className="ml-auto max-[700px]:ml-0"
              onClick={() => {
                setState('');
                setBandwidth(0.06);
                setShowMedians(true);
                setSelectedYear(2026);
                setHoverYear(null);
              }}
            >
              Reset view
            </button>
          </section>

          <section
            className="mb-[22px] grid grid-cols-3 gap-4 max-[700px]:grid-cols-1 max-[700px]:gap-2 [&>div]:rounded-[10px] [&>div]:border [&>div]:border-[#dde5f0] [&>div]:bg-white [&>div]:px-5 [&>div]:py-[18px] max-[700px]:[&>div]:p-3.5 [&_span]:block [&_span]:text-xs [&_span]:text-[#64758d] [&_small]:block [&_small]:text-xs [&_small]:text-[#64758d] [&_strong]:my-1.5 [&_strong]:block [&_strong]:text-[clamp(24px,2.5vw,32px)] [&_strong]:tracking-[-0.03em] [&_strong]:text-[#1b4fb0]"
            aria-label="Market summary"
          >
            <div>
              <span>{last?.year} median across metros</span>
              <strong>{last ? currency(last.median) : '—'}</strong>
              <small>Each metro has equal weight</small>
            </div>
            <div>
              <span>
                Median change, {first?.year}–{last?.year}
              </span>
              <strong>
                {growth >= 0 ? '+' : ''}
                {growth.toFixed(1)}%
              </strong>
              <small>Nominal values · not inflation-adjusted</small>
            </div>
            <div>
              <span>Metros in {last?.year} sample</span>
              <strong>{last?.count ?? 0}</strong>
              <small>{state ? `StateName = ${state}` : 'United States aggregate excluded'}</small>
            </div>
          </section>

          <section
            className="rounded-xl border border-[#dde5f0] bg-white px-[22px] pt-[22px] pb-3.5 max-[700px]:p-3.5"
            aria-label="Home value distribution chart"
          >
            <div className="flex flex-wrap justify-between gap-3.5 [&_h2]:mb-[5px] [&_h2]:text-[17px] [&_h2]:font-bold [&_h2]:text-[#17335a] [&_p]:text-xs [&_p]:leading-[1.6] [&_p]:text-[#687b95]">
              <div>
                <h2>A changing housing landscape</h2>
                <p>Higher curves show where metro home values are more concentrated.</p>
              </div>
              <span className="flex items-center self-center gap-[7px] text-[11px] text-[#5c708d] [&_i]:inline-block [&_i]:h-2.5 [&_i]:w-[18px] [&_i]:rounded-xs [&_i]:bg-[#2563eb] [&_i]:opacity-70 [&_b]:ml-2.5 [&_b]:inline-block [&_b]:h-[15px] [&_b]:w-0.5 [&_b]:bg-[#102e68]">
                <i />
                Metro density{' '}
                {showMedians && (
                  <>
                    <b />
                    Median
                  </>
                )}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_220px] gap-5 max-[1150px]:grid-cols-1">
              <div className="min-w-0 overflow-x-auto" ref={ref}>
                <svg
                  className="static block max-w-none"
                  width={width}
                  height={height}
                  role="group"
                  aria-labelledby={titleId}
                  aria-describedby={descriptionId}
                >
                  <title id={titleId}>Distribution of typical metro home values, 2000–2026</title>
                  <desc id={descriptionId}>
                    Blue ridges show Gaussian density on a logarithmic price scale. Each metro has
                    equal weight. Hover or focus a year for quartiles; select it to keep its
                    details. Newer years appear at the top.
                  </desc>
                  {/* Draw the shared price grid behind the ridges. */}
                  {ticks.map((tick) => (
                    <g key={tick}>
                      <line
                        x1={x(tick)}
                        x2={x(tick)}
                        y1={10}
                        y2={bottom}
                        stroke="#e3eaf3"
                        strokeDasharray="3 5"
                      />
                      <text
                        x={x(tick)}
                        y={bottom + 25}
                        textAnchor="middle"
                        className="fill-[#657b99] text-[11px]"
                      >
                        {compactCurrency(tick)}
                      </text>
                    </g>
                  ))}
                  {curves?.ridges.map((ridge, index) => {
                    // Years are ascending, so moving each baseline upward puts newer years on top.
                    const base = bottom - index * rowGap;
                    const y = (value: number) => base - (value / curves.maxDensity) * ridgeHeight;
                    // The filled area closes at the baseline; the separate line traces its top edge.
                    const areaPath =
                      area<{ price: number; value: number }>()
                        .x((point) => x(point.price))
                        .y0(base)
                        .y1((point) => y(point.value))
                        .curve(curveMonotoneX)(ridge.points) ?? '';
                    const linePath =
                      line<{ price: number; value: number }>()
                        .x((point) => x(point.price))
                        .y((point) => y(point.value))
                        .curve(curveMonotoneX)(ridge.points) ?? '';
                    const highlighted = active?.year === ridge.year;
                    return (
                      <g
                        key={ridge.year}
                        className="cursor-pointer focus-visible:outline-none! [&:focus-visible_path]:stroke-[#b66e05] [&:focus-visible_path]:stroke-[2.5px]"
                        role="button"
                        tabIndex={0}
                        aria-label={`${ridge.year}: median ${currency(ridge.median)}, ${ridge.count} metros. Select for quartiles.`}
                        aria-pressed={selectedYear === ridge.year}
                        onMouseEnter={() => setHoverYear(ridge.year)}
                        onMouseLeave={() => setHoverYear(null)}
                        onFocus={() => setHoverYear(ridge.year)}
                        onBlur={() => setHoverYear(null)}
                        onClick={() => setSelectedYear(ridge.year)}
                        onKeyDown={(event) => {
                          // Give the focusable SVG group the same activation keys as a button.
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setSelectedYear(ridge.year);
                          }
                        }}
                      >
                        <path
                          d={areaPath}
                          fill="#2563eb"
                          fillOpacity={highlighted ? 0.86 : 0.38 + index * 0.035}
                        />
                        <path
                          d={linePath}
                          fill="none"
                          stroke={highlighted ? '#123a92' : '#2563eb'}
                          strokeWidth={highlighted ? 2 : 1.2}
                        />
                        <line
                          x1={margin.left}
                          x2={width - margin.right}
                          y1={base}
                          y2={base}
                          stroke="#b8cbe7"
                          strokeOpacity={0.5}
                        />
                        <rect
                          x={2}
                          y={base - 19}
                          width={49}
                          height={26}
                          rx={5}
                          fill={highlighted ? '#e0ebff' : '#f8faff'}
                        />
                        <text
                          x={43}
                          y={base - 2}
                          textAnchor="end"
                          className="fill-[#274775] text-xs font-bold"
                        >
                          {ridge.year}
                        </text>
                        {showMedians && (
                          <>
                            <line
                              x1={x(ridge.median)}
                              x2={x(ridge.median)}
                              y1={base - 17}
                              y2={base + 3}
                              stroke="#102e68"
                              strokeWidth={2}
                            />
                            <circle
                              cx={x(ridge.median)}
                              cy={base - 17}
                              r={3}
                              fill="#102e68"
                              stroke="white"
                            />
                          </>
                        )}
                      </g>
                    );
                  })}
                  <line
                    x1={margin.left}
                    x2={width - margin.right}
                    y1={bottom}
                    y2={bottom}
                    stroke="#91a4c1"
                  />
                  <text
                    x={margin.left + plotWidth / 2}
                    y={height - 12}
                    textAnchor="middle"
                    className="fill-[#405a7b] text-xs"
                  >
                    Typical home value (USD · logarithmic scale)
                  </text>
                </svg>
              </div>
              {/* Announce updated year statistics politely to assistive technology. */}
              <aside
                className="mt-[18px] self-start rounded-[9px] border border-[#e1e9f5] bg-[#f5f8fd] p-[18px] max-[1150px]:mt-0 [&_h3]:mt-1 [&_h3]:mb-2 [&_h3]:text-[34px] [&_h3]:font-[750] [&_h3]:text-[#1d4c9f] max-[1150px]:[&_h3]:text-[26px] [&_p]:text-[11px] [&_p]:leading-[1.65] [&_p]:text-[#61738e] [&_small]:text-[11px] [&_small]:leading-[1.65] [&_small]:text-[#61738e] [&_dl]:my-[18px] max-[1150px]:[&_dl]:my-2 max-[1150px]:[&_dl]:grid max-[1150px]:[&_dl]:grid-cols-4 max-[1150px]:[&_dl]:gap-3 max-[700px]:[&_dl]:grid-cols-2 [&_dl>div]:border-b [&_dl>div]:border-[#dde6f3] [&_dl>div]:py-[9px] [&_dt]:text-[11px] [&_dt]:text-[#5d7392] [&_dd]:mt-[3px] [&_dd]:text-[17px] [&_dd]:font-bold [&_dd]:text-[#203f6c]"
                aria-live="polite"
                aria-atomic="true"
              >
                {active && (
                  <>
                    <span className="text-[11px] font-bold tracking-[0.13em] text-[#537096]">
                      YEAR IN FOCUS
                    </span>
                    <h3>{active.year}</h3>
                    <p>
                      Hover or focus a ridge to explore. Click or press Enter to keep a year
                      selected.
                    </p>
                    <dl>
                      <div>
                        <dt>Median</dt>
                        <dd>{currency(active.median)}</dd>
                      </div>
                      <div>
                        <dt>Lower quartile (Q1)</dt>
                        <dd>{currency(active.q1)}</dd>
                      </div>
                      <div>
                        <dt>Upper quartile (Q3)</dt>
                        <dd>{currency(active.q3)}</dd>
                      </div>
                      <div>
                        <dt>Metro sample</dt>
                        <dd>{active.count}</dd>
                      </div>
                    </dl>
                    <div className="mb-[15px] text-xs leading-[1.65]">
                      The middle 50% of metros fall between{' '}
                      <strong>{compactCurrency(active.q1)}</strong> and{' '}
                      <strong>{compactCurrency(active.q3)}</strong>.
                    </div>
                    <small>
                      {active.fallbackCount} of {active.count} metros use an annual mean because
                      December is unavailable.
                    </small>
                  </>
                )}
              </aside>
            </div>
            <p className="mt-2.5 border-t border-[#e6edf6] pt-3 text-xs leading-[1.6] text-[#687b95]">
              Read left to right for higher prices; compare ridges for shifts in the distribution.
              All years share the same price and density scales. Sample coverage varies by year.
            </p>
          </section>

          <footer className="mt-[18px] mb-1 text-[11px] leading-[1.8] text-[#70819a]">
            Adapted from the supplied viz-files.zip. Original references:{' '}
            <a href="https://vizhub.com/viz/65a26f760f5b4d3f976d1cd7cb43a221">density estimation</a>{' '}
            and{' '}
            <a href="https://vizhub.com/viz/0f5046deaaec48dea3b9009a8e605502">
              stacked faceted layout
            </a>{' '}
            (MIT attribution retained from the source).
          </footer>
        </>
      )}
    </main>
  );
}
