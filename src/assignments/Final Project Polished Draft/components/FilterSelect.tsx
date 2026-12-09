// Reusable dropdown used by the Year, Industry, and Region controls.
export function FilterSelect({
  label,
  onChange,
  options,
  value,
}: {
  // Visible name of the filter, such as "Year" or "Industry".
  label: string;
  // Notify the parent dashboard so it can update shared filter state and chart data.
  onChange: (value: string) => void;
  // Available choices, including an "All" choice when supplied by the parent.
  options: string[];
  // The parent owns the selected value; this component does not keep separate local state.
  value: string;
}) {
  return (
    // Wrapping the select in a label associates its visible name with the dropdown.
    // The flex layout lets filters share a row and grow to fill the available width.
    <label className="flex min-w-36 flex-1 flex-col gap-1.5 text-xs font-bold uppercase text-slate-500">
      {label}
      <select
        className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold normal-case text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        value={value}
        // Pass just the selected string to the parent instead of the browser event object.
        onChange={(event) => onChange(event.target.value)}
      >
        {/* Each choice uses the same string for its displayed text and submitted value.
            Options should be unique because their strings also serve as React keys. */}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
