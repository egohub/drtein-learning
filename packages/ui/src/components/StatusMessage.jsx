/** Shared empty and error state: what happened, and one way forward. */
export default function StatusMessage({ icon: Icon, title, body, actionLabel, onAction, role }) {
  return (
    <div className="dt-status" role={role}>
      {Icon && <Icon size={28} aria-hidden="true" />}
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {onAction && (
        <button type="button" className="btn btn-outline-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
