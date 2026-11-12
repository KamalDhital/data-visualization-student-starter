import { csvParse } from 'd3-dsv';
import { quantileSorted } from 'd3-array';

// Use the same comparison years as the supplied visualization.
export const TARGET_YEARS = [2000, 2003, 2006, 2009, 2012, 2015, 2018, 2021, 2024, 2026];
// BASE_URL keeps the CSV path valid when the app is hosted under a repository subdirectory.
export const DATA_URL = `${import.meta.env.BASE_URL}data/housing-market-analyst/housing_prices_us_metros.csv`;

export interface Metro {
  name: string;
  state: string;
  // Monthly date strings are keys, for example: { '2024-12-31': 350000 }.
  values: Record<string, number>;
}

export interface HousingData {
  metros: Metro[];
  dates: string[];
}

// Convert the wide CSV (one row per metro, one column per month) into typed records.
// The caller can cancel the request when the component unmounts or retries.
export async function loadHousingData(signal: AbortSignal): Promise<HousingData> {
  const response = await fetch(DATA_URL, { signal });
  if (!response.ok) throw new Error(`Could not load housing data (${response.status}).`);
  const raw = csvParse(await response.text());
  // ISO date columns sort chronologically; metadata columns are excluded.
  const dates = raw.columns.filter((column) => /^\d{4}-\d{2}-\d{2}$/.test(column)).sort();
  if (!dates.length) throw new Error('The housing CSV has no monthly date columns.');
  // Keep metropolitan areas only so the national aggregate is not counted as a metro.
  const metros = raw
    .filter((row) => row.RegionType === 'msa')
    .map((row) => {
      const values: Record<string, number> = {};
      for (const date of dates) {
        const value = Number(row[date]);
        // Missing cells become zero with Number(); exclude them and other invalid prices.
        if (Number.isFinite(value) && value > 0) values[date] = value;
      }
      return { name: row.RegionName ?? '', state: row.StateName ?? '', values };
    });
  if (!metros.length) throw new Error('The housing CSV has no metro records.');
  return { metros, dates };
}

// Preserve the zip's December sample, with an annual mean for missing December values.
export function summarizeYears(data: HousingData, state: string) {
  // An empty state means all metros; otherwise match the CSV's StateName field.
  const metros = data.metros.filter((metro) => !state || metro.state === state);
  return TARGET_YEARS.map((year) => {
    const dates = data.dates.filter((date) => date.startsWith(`${year}-`));
    let fallbackCount = 0;
    const values = metros
      .flatMap((metro) => {
        const december = metro.values[`${year}-12-31`];
        if (december !== undefined) return [december];
        // For missing December values (including partial years), average available months.
        // Returning [] from flatMap omits metros with no observations for this year.
        const available = dates.flatMap((date) =>
          metro.values[date] === undefined ? [] : [metro.values[date]],
        );
        if (!available.length) return [];
        fallbackCount++;
        return [available.reduce((sum, value) => sum + value, 0) / available.length];
      })
      // quantileSorted requires ascending numeric order.
      .sort((a, b) => a - b);
    return {
      year,
      values,
      fallbackCount,
      count: values.length,
      // Q1 and Q3 bound the middle 50% of the equally weighted metro sample.
      q1: quantileSorted(values, 0.25) ?? 0,
      median: quantileSorted(values, 0.5) ?? 0,
      q3: quantileSorted(values, 0.75) ?? 0,
    };
    // Empty years cannot produce a meaningful density curve.
  }).filter((year) => year.count > 0);
}

// The original Gaussian KDE, evaluated on a shared log10-price grid.
export function density(values: number[], grid: number[], bandwidth: number) {
  // Work in log10 dollars to match the chart's logarithmic price axis.
  // Larger bandwidths spread each observation farther, producing smoother curves.
  const logs = values.map(Math.log10);
  return grid.map(
    (point) =>
      logs.reduce((sum, value) => {
        // Sum each metro's bell-shaped contribution at this grid point.
        const z = (point - value) / bandwidth;
        return sum + Math.exp(-0.5 * z * z);
      }, 0) /
      // Normalize by sample size and Gaussian scale so heights represent density.
      (logs.length * bandwidth * Math.sqrt(2 * Math.PI)),
  );
}

// Short labels fit on the price axis; detail panels use full dollar amounts below.
export function compactCurrency(value: number) {
  return value >= 1_000_000
    ? `$${(value / 1_000_000).toFixed(2)}M`
    : `$${Math.round(value / 1000)}K`;
}

export const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}).format;
