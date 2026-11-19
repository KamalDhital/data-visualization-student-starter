import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { max } from 'd3-array';
import { geoGraticule, geoNaturalEarth1, geoPath } from 'd3-geo';
import { scaleSqrt } from 'd3-scale';
import { select } from 'd3-selection';
import { zoomIdentity, type D3ZoomEvent, type ZoomBehavior } from 'd3-zoom';
import { countryCoordinates, worldCountries } from '../config';
import { formatCurrency, formatPercent } from '../format';
import type { CountryDatum } from '../types';
import { Card } from './Card';
import { attachMapZoom, MAP_HEIGHT, MAP_WIDTH } from './mapZoom';

type AdoptionBand = {
  color: string;
  id: string;
  label: string;
  max: number;
  min: number;
};

const adoptionBands: AdoptionBand[] = [
  { color: '#93c5fd', id: 'emerging', label: '< 35%', min: 0, max: 35 },
  { color: '#14b8a6', id: 'growing', label: '35-50%', min: 35, max: 50 },
  { color: '#1d4ed8', id: 'leading', label: '50%+', min: 50, max: Infinity },
];

const landColors = ['#e7d9b8', '#d8c49d', '#c7d8bd', '#d5c6aa'];
const companyCountLegend = [
  { color: adoptionBands[0].color, label: 25, stroke: '#60a5fa' },
  { color: adoptionBands[1].color, label: 75, stroke: '#0f766e' },
  { color: adoptionBands[2].color, label: 150, stroke: '#1e40af' },
];

function getAdoptionBand(adoption: number) {
  return (
    adoptionBands.find((band) => adoption >= band.min && adoption < band.max) ?? adoptionBands[0]
  );
}

// Renders the geographic overview and lets the user select a country.
export function AdoptionMap({
  countries,
  selectedCountry,
  onSelectCountry,
}: {
  countries: CountryDatum[];
  onSelectCountry: (country: string | null) => void;
  selectedCountry: string | null;
}) {
  const width = MAP_WIDTH;
  const height = 700;
  const uid = useId().replace(/:/g, '');
  const viewportRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const gestureRef = useRef({ x: 0, y: 0, moved: false });
  const [transform, setTransform] = useState(zoomIdentity);
  const [isInteracting, setIsInteracting] = useState(false);
  const [hoveredCountry, setHoveredCountry] = useState<CountryDatum | null>(null);
  const [activeBandId, setActiveBandId] = useState<string | null>(null);

  useEffect(() => {
    if (!viewportRef.current) return;
    const viewport = select(viewportRef.current);
    const behavior = attachMapZoom(viewportRef.current)
      .on('start', (event: D3ZoomEvent<SVGSVGElement, unknown>) => {
        setHoveredCountry(null);
        setIsInteracting(
          event.sourceEvent?.type === 'mousedown' || event.sourceEvent?.type === 'touchstart',
        );
      })
      .on('zoom', (event: D3ZoomEvent<SVGSVGElement, unknown>) => setTransform(event.transform))
      .on('end', () => setIsInteracting(false));
    zoomRef.current = behavior;
    return () => {
      viewport.on('.zoom', null);
      zoomRef.current = null;
    };
  }, []);

  const changeZoom = (factor: number) => {
    if (viewportRef.current && zoomRef.current) {
      select(viewportRef.current).call(zoomRef.current.scaleBy, factor);
    }
  };
  const resetZoom = () => {
    if (viewportRef.current && zoomRef.current) {
      select(viewportRef.current).call(zoomRef.current.transform, zoomIdentity);
    }
  };

  // Keep only countries that have a latitude/longitude entry in config.ts.
  const countriesWithCoordinates = useMemo(
    () =>
      countries
        .map((country) => ({
          ...country,
          coordinates: countryCoordinates[country.country],
        }))
        .filter((country) => country.coordinates),
    [countries],
  );

  // Fit a Natural Earth projection into the SVG so real country outlines fill the panel.
  const projection = useMemo(
    () =>
      geoNaturalEarth1().fitExtent(
        [
          [24, 12],
          [width - 24, MAP_HEIGHT - 12],
        ],
        { type: 'Sphere' },
      ),
    [width],
  );
  const { graticulePath, spherePath, countryPaths } = useMemo(() => {
    const pathGenerator = geoPath(projection);
    return {
      graticulePath: pathGenerator(geoGraticule().step([30, 30])()),
      spherePath: pathGenerator({ type: 'Sphere' }),
      countryPaths: worldCountries.features.map((country) => pathGenerator(country)),
    };
  }, [projection]);
  const activeBand = adoptionBands.find((band) => band.id === activeBandId);

  // Color encodes adoption band; radius encodes how many companies are represented.
  const radiusScale = scaleSqrt()
    .domain([0, max(countriesWithCoordinates, (country) => country.companies) ?? 1])
    .range([5, 20]);
  const activeOrHoveredCountry =
    hoveredCountry ?? countries.find((country) => country.country === selectedCountry) ?? null;

  return (
    <Card className="min-w-0" title="Global AI Adoption Map">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2">
        <div className="flex items-center gap-2" role="group" aria-label="Map zoom controls">
          <button
            type="button"
            onClick={() => changeZoom(1 / 1.5)}
            disabled={transform.k <= 1}
            aria-label="Zoom out"
            className="h-8 w-8 touch-manipulation rounded border border-slate-300 text-base font-bold focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-40"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => changeZoom(1.5)}
            disabled={transform.k >= 8}
            aria-label="Zoom in"
            className="h-8 w-8 touch-manipulation rounded border border-slate-300 text-base font-bold focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-40"
          >
            +
          </button>
          <button
            type="button"
            onClick={resetZoom}
            className="h-8 touch-manipulation rounded border border-slate-300 px-3 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            Reset view
          </button>
          <span className="min-w-12 text-xs text-slate-600" aria-live="polite">
            {Math.round(transform.k * 100)}%
          </span>
        </div>
      </div>
      <svg
        ref={viewportRef}
        style={{ touchAction: 'none' }}
        className="block h-auto w-full"
        viewBox={`0 0 ${width} ${height}`}
        role="group"
      >
        <title>Country-level AI adoption on a world map</title>
        <defs>
          <clipPath id={`${uid}-viewport`}>
            <rect width={width} height={MAP_HEIGHT} />
          </clipPath>
          <linearGradient id={`${uid}-ocean`} x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#eff6ff" />
            <stop offset="58%" stopColor="#dbeafe" />
            <stop offset="100%" stopColor="#bfdbfe" />
          </linearGradient>
          <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0f172a" floodOpacity="0.14" />
          </filter>
        </defs>
        <rect width={width} height={height} fill="#ffffff" />
        <rect
          x={24}
          y={594}
          width={width - 48}
          height={82}
          rx={8}
          fill="#f8fafc"
          stroke="#e2e8f0"
        />
        <g
          clipPath={`url(#${uid}-viewport)`}
          style={{
            cursor: isInteracting ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none',
          }}
          tabIndex={0}
          role="group"
          aria-label="Zoomable world map"
          onPointerDownCapture={(event) => {
            if (event.isPrimary) {
              gestureRef.current = { x: event.clientX, y: event.clientY, moved: false };
            } else {
              gestureRef.current.moved = true;
            }
          }}
          onPointerMoveCapture={(event) => {
            if (event.buttons === 0 && event.pointerType === 'mouse') return;
            const gesture = gestureRef.current;
            if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 5) {
              gesture.moved = true;
            }
          }}
          onPointerCancel={() => {
            gestureRef.current.moved = true;
          }}
          onClickCapture={(event) => {
            // A drag or pinch ending over a bubble must not select a country.
            if (gestureRef.current.moved && event.detail !== 0) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === '+' || event.key === '=') {
              event.preventDefault();
              changeZoom(1.5);
            } else if (event.key === '-') {
              event.preventDefault();
              changeZoom(1 / 1.5);
            } else if (event.key === 'Home') {
              event.preventDefault();
              resetZoom();
            } else if (event.key.startsWith('Arrow') && viewportRef.current && zoomRef.current) {
              event.preventDefault();
              const distance = 60 / transform.k;
              select(viewportRef.current).call(
                zoomRef.current.translateBy,
                event.key === 'ArrowLeft' ? distance : event.key === 'ArrowRight' ? -distance : 0,
                event.key === 'ArrowUp' ? distance : event.key === 'ArrowDown' ? -distance : 0,
              );
            }
          }}
        >
          <rect width={width} height={MAP_HEIGHT} fill={`url(#${uid}-ocean)`} />
          <g transform={transform.toString()}>
            {spherePath ? (
              <path d={spherePath} fill={`url(#${uid}-ocean)`} filter={`url(#${uid}-shadow)`} />
            ) : null}
            {/* Draw latitude/longitude guide lines first, then the country shapes above them. */}
            {graticulePath ? (
              <path
                d={graticulePath}
                fill="none"
                stroke="#93c5fd"
                strokeOpacity={0.7}
                strokeWidth={0.6}
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
            {countryPaths.map((path, index) => {
              return path ? (
                <path
                  key={index}
                  d={path}
                  fill={landColors[index % landColors.length]}
                  stroke="#f8fafc"
                  strokeLinejoin="round"
                  strokeWidth={0.5}
                  vectorEffect="non-scaling-stroke"
                />
              ) : null;
            })}
            {/* The sphere outline gives the projected map a clean boundary. */}
            <path
              d={spherePath ?? undefined}
              fill="none"
              stroke="#64748b"
              strokeOpacity={0.65}
              strokeWidth={0.9}
              vectorEffect="non-scaling-stroke"
            />
            {/* Dataset markers sit on top of the map and drive linked country selection. */}
            {countriesWithCoordinates.map((country, index) => {
              const projectedPoint = projection([country.coordinates.lon, country.coordinates.lat]);
              if (!projectedPoint) return null;

              const [x, y] = projectedPoint;
              const isSelected = selectedCountry === country.country;
              const isHovered = hoveredCountry?.country === country.country;
              const adoptionBand = getAdoptionBand(country.adoption);
              const isInActiveBand = activeBand ? adoptionBand.id === activeBand.id : true;
              const isDimmed = Boolean((selectedCountry && !isSelected) || !isInActiveBand);
              const radius = radiusScale(country.companies);

              return (
                <g
                  key={`${country.country}-${index}`}
                  transform={`translate(${x} ${y}) scale(${1 / transform.k})`}
                >
                  <circle
                    cx={0}
                    cy={0}
                    r={radius + 4}
                    fill="transparent"
                    className="cursor-pointer"
                    onClick={() => {
                      setHoveredCountry(null);
                      onSelectCountry(isSelected ? null : country.country);
                    }}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'touch' && !isInteracting)
                        setHoveredCountry(country);
                    }}
                    onPointerLeave={() => setHoveredCountry(null)}
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={radius}
                    fill={adoptionBand.color}
                    fillOpacity={isDimmed ? 0.18 : 0.88}
                    stroke={isSelected || isHovered ? '#0f172a' : '#ffffff'}
                    strokeWidth={isSelected || isHovered ? 3 : 1.5}
                    className="cursor-pointer transition-all"
                    onClick={() => {
                      setHoveredCountry(null);
                      onSelectCountry(isSelected ? null : country.country);
                    }}
                    onFocus={() => setHoveredCountry(country)}
                    onBlur={() => setHoveredCountry(null)}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'touch' && !isInteracting)
                        setHoveredCountry(country);
                    }}
                    onPointerLeave={() => setHoveredCountry(null)}
                    tabIndex={0}
                    role="button"
                    aria-label={`Select ${country.country}, ${formatPercent(country.adoption)} AI adoption`}
                    aria-pressed={isSelected}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelectCountry(isSelected ? null : country.country);
                      }
                    }}
                  />
                  {isSelected || isHovered ? (
                    <text
                      x={0}
                      y={-radius - 8}
                      textAnchor="middle"
                      className="fill-slate-900 text-[13px] font-semibold"
                    >
                      {country.country} {formatPercent(country.adoption)}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        </g>
        {activeOrHoveredCountry ? (
          <g transform="translate(866 72)">
            <rect width={274} height={118} rx={8} fill="#ffffff" stroke="#cbd5e1" />
            <text x={16} y={30} className="fill-slate-950 text-[18px] font-bold">
              {activeOrHoveredCountry.country}
            </text>
            <text x={16} y={56} className="fill-slate-600 text-[14px]">
              Adoption {formatPercent(activeOrHoveredCountry.adoption)}
            </text>
            <text x={16} y={80} className="fill-slate-600 text-[14px]">
              Companies {activeOrHoveredCountry.companies} | Maturity{' '}
              {activeOrHoveredCountry.maturity.toFixed(1)}
            </text>
            <text x={16} y={104} className="fill-slate-600 text-[14px]">
              Investment {formatCurrency(activeOrHoveredCountry.investment)} per employee
            </text>
          </g>
        ) : null}
        <g transform="translate(50 642)" aria-label="Interactive adoption color legend">
          <text x={0} y={-24} className="fill-slate-700 text-[14px] font-bold">
            Adoption range
          </text>
          {adoptionBands.map((band, index) => {
            const isActive = activeBandId === band.id;

            return (
              <g
                key={band.id}
                transform={`translate(${index * 112} 0)`}
                className="cursor-pointer"
                onClick={() => setActiveBandId(isActive ? null : band.id)}
                tabIndex={0}
                role="button"
                aria-label={`Highlight countries with ${band.label} AI adoption`}
              >
                <rect
                  x={0}
                  y={-14}
                  width={98}
                  height={36}
                  rx={6}
                  fill={isActive ? '#eff6ff' : '#ffffff'}
                  stroke={isActive ? '#1d4ed8' : '#cbd5e1'}
                  strokeWidth={isActive ? 1.8 : 1}
                />
                <circle cx={18} cy={4} r={8} fill={band.color} stroke="#ffffff" />
                <text x={34} y={9} className="fill-slate-700 text-[13px] font-semibold">
                  {band.label}
                </text>
              </g>
            );
          })}
        </g>
        <g transform="translate(742 642)" aria-label="Bubble size legend">
          <text x={0} y={-24} className="fill-slate-700 text-[14px] font-bold">
            Company count
          </text>
          {companyCountLegend.map((item, index) => (
            <g key={item.label} transform={`translate(${index * 92} 0)`}>
              <circle
                cx={12}
                cy={4}
                r={radiusScale(item.label)}
                fill={item.color}
                fillOpacity={0.72}
                stroke={item.stroke}
                strokeWidth={1.5}
              />
              <text x={40} y={9} className="fill-slate-600 text-[13px]">
                {item.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </Card>
  );
}
