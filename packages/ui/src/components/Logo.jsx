/** Placeholder wordmark until the real logo is supplied. */
export default function Logo({ inverse = false }) {
  return (
    <span className={`dt-logo${inverse ? ' dt-logo--inverse' : ''}`}>
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect className="dt-logo__tile" width="34" height="34" rx="8" />
        <path className="dt-logo__trace" d="M5 19h6l2-3 2 3h1.5l2.5-12 3 18 2-6h5" />
      </svg>
      <span className="dt-logo__name" lang="en">
        DrTein <span>Learning</span>
      </span>
    </span>
  );
}
