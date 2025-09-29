export default function Modal({ open, title, children, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title || "modal"}
        onClick={(e) => e.stopPropagation()}
      >
        {title ? <h3 className="modal-title">{title}</h3> : null}
        <div className="modal-body">{children}</div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
}