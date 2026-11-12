# Week 12: Housing Market Analyst

An interactive ridgeline visualization of typical home values across US metropolitan areas. This assignment explores how the distribution of metro home values changes between 2000 and 2026.

## Overview

**Distribution of Metro Prices** compares selected years using overlapping blue density curves on a shared logarithmic price axis. The visualization highlights changes in the center and spread of the housing market while allowing users to explore individual years and filter metros by state.

Week 12 appears directly below Week 11 in the assignment sidebar.

## Getting Started

Run these commands from the repository root:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite and select **Week-12 Housing Market** in the sidebar. With the default port and current Vite base path, the direct link is:

```text
http://localhost:5173/data-visualization-student-starter/?example=week-12
```

To build and preview the production version:

```bash
npm run build
npm run preview
```

Use the preview URL printed in the terminal, with `?example=week-12` appended to the application path.

## Features

- **Ridgeline chart:** Compare metro home value distributions for 2000, 2003, 2006, 2009, 2012, 2015, 2018, 2021, 2024, and 2026.
- **State filter:** View all US metros or filter using the dataset's `StateName` field.
- **Smoothing control:** Choose Fine (0.04), Original (0.06), or Smooth (0.10) density bandwidth.
- **Median markers:** Show or hide the median indicator on each ridge.
- **Year details:** Inspect the median, lower quartile, upper quartile, sample size, and annual-mean fallback count.
- **Market summary:** View the latest sample's median, the percentage change from the earliest displayed median, and the latest metro count.
- **Reset control:** Restore all metros, the original smoothing, visible median markers, and the 2026 selection.
- **Responsive layout:** Adapt the chart and details panel to smaller screens, with horizontal scrolling when needed.
- **Load handling:** Display loading and error messages, with a retry option.

## Using the Visualization

1. Select a state or leave **All US metros** selected.
2. Compare the ridges from older years at the bottom to newer years at the top. Prices increase from left to right.
3. Hover over a ridge or use Tab to focus it and inspect its year details.
4. Click a ridge, or press Enter or Space while it is focused, to retain that year as the selection after moving away.
5. Adjust smoothing or toggle median markers to explore the distribution. Use **Reset view** to restore the defaults.

Higher curves indicate a greater concentration of metros around a price range. The price axis is logarithmic, so equal distances represent equal price ratios rather than equal dollar differences. All ridges in the current view share the same price and density scales; the scales are recalculated when the state filter changes.

## Dataset

The visualization loads the existing CSV directly from:

```text
public/data/housing-market-analyst/housing_prices_us_metros.csv
```

The bundled file contains monthly columns from January 2000 through September 2026. No additional dataset copy or external data service is required.

| Field                               | Use                                                          |
| ----------------------------------- | ------------------------------------------------------------ |
| `RegionName`                        | Identifies the metropolitan area.                            |
| `RegionType`                        | Includes only `msa` records; excludes the country aggregate. |
| `StateName`                         | Supplies the state filter options and matching values.       |
| Monthly date columns (`YYYY-MM-DD`) | Provide typical home values in US dollars.                   |

The file URL uses Vite's `BASE_URL` so it works under the repository's configured deployment path.

## Methodology

### Annual Samples

For each selected year, each metro contributes its December value. If December is unavailable, the application uses the mean of that metro's available monthly values for the year. Metros without valid values for a year are excluded from that year's sample. Only finite, positive home values are retained.

Because the bundled 2026 data ends in September, its annual sample uses the available months rather than a December value.

### Density and Summary Statistics

The chart applies a Gaussian kernel density estimate to `log10` home values. Curves are evaluated on a shared grid and use a default bandwidth of 0.06, preserving the original visualization's approach. Quartiles and medians are calculated from each year's sorted metro values.

The summary percentage change is calculated as:

```text
(latest displayed median / earliest displayed median - 1) × 100
```

### Interpretation Limits

- Each metro receives equal weight; results are not population-weighted national home prices.
- The curves describe variation across metros, not the distribution of individual home prices.
- Dollar values are nominal and are not adjusted for inflation.
- Sample coverage can vary by year. Median changes compare available yearly samples rather than a fixed set of matched metros.
- State filtering follows `StateName`; it does not separately allocate metros that span multiple states.
- Curve heights represent density in logarithmic price space, not metro counts per dollar.

## Project Structure

```text
src/assignments/week-12/
├── HousingMarketExplorer.tsx
├── housingMarketModel.ts
└── README.md
```

| File                                                       | Responsibility                                                                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [HousingMarketExplorer.tsx](./HousingMarketExplorer.tsx)   | Renders the chart, controls, summary cards, and year details; manages interaction state and Tailwind styling.       |
| [housingMarketModel.ts](./housingMarketModel.ts)           | Loads and parses the CSV, creates annual samples, calculates quartiles and density estimates, and formats currency. |
| [../index.ts](../index.ts)                                 | Registers Week 12 in the assignment navigation.                                                                     |
| [../week-01/useDimensions.ts](../week-01/useDimensions.ts) | Provides the shared ResizeObserver hook for chart sizing.                                                           |

## Technology

- **React and TypeScript:** Components, state, and typed housing models.
- **D3 modules:** CSV parsing, quartile calculations, logarithmic scales, and SVG area/line generation.
- **Tailwind CSS:** Utility classes for layout, typography, colors, responsive behavior, and keyboard-focus indicators. No separate Week 12 stylesheet is required.
- **Vite:** Development server and production build.

Week 12 uses the repository's existing dependencies.

## Original Visualization and Credits

This project adapts the supplied `viz-files.zip`, particularly `App.jsx`, `styles.css`, and the container-sizing approach in `useContainerDimensions.js`. It retains the original blue ridgeline design, selected years, logarithmic price scale, annual sampling method, and Gaussian density calculation.

The implementation adds typed models, state filtering, smoothing controls, optional median markers, keyboard interaction, persistent year details, summary cards, responsive Tailwind styling, and load-error handling.

References retained from the supplied source, which identifies them as MIT-licensed:

- [Density estimation reference](https://vizhub.com/viz/65a26f760f5b4d3f976d1cd7cb43a221)
- [Stacked faceted layout reference](https://vizhub.com/viz/0f5046deaaec48dea3b9009a8e605502)
