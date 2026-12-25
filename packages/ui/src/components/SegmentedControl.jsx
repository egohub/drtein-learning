/** One choice out of a few. Used for language, billing period and playback speed. */
export default function SegmentedControl({ label, options, value, onChange, size }) {
  return (
    <div className={`dt-segmented${size === 'sm' ? ' dt-segmented--sm' : ''}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.lang}
          aria-label={option.ariaLabel}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
