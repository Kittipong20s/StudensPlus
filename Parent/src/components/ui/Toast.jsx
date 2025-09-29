export default function Toast({ items = [], onDismiss }) {
  return (
    <div className="toast-stack">
      {items.map(t => (
        <div
          key={t.id}
          className={`toast toast-${t.type || "info"}`}
          onClick={() => onDismiss && onDismiss(t.id)}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}