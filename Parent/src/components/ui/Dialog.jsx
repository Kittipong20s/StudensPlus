export default function Dialog({
  open,
  title,
  content,
  confirmText = "ตกลง",
  cancelText = "ยกเลิก",
  onConfirm,
  onCancel,
  children, // ถ้าอยากส่ง JSX เองแทน content ก็ได้
}) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title || "dialog"}
        onClick={(e) => e.stopPropagation()}
      >
        {title ? <h3 className="dialog-title">{title}</h3> : null}
        <div className="dialog-content">
          {children ?? (content ? <p>{content}</p> : null)}
        </div>
        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={onCancel}>
            {cancelText}
          </button>
          <button className="btn" onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}