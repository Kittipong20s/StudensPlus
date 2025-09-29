import { useMemo } from "react";

/**
 * items: [{ key: 'info', label: 'ข้อมูล', render: () => <div/> }]
 * activeKey: string
 * onChange: (key) => void
 */
export default function Tabs({ items = [], activeKey, onChange }) {
  const active = useMemo(
    () => items.find((it) => it.key === activeKey),
    [items, activeKey]
  );

  return (
    <div className="tabs">
      <div className="tab-list">
        {items.map((it) => (
          <button
            key={it.key}
            className={`tab ${activeKey === it.key ? "active" : ""}`}
            onClick={() => onChange && onChange(it.key)}
            type="button"
          >
            {it.label}
          </button>
        ))}
      </div>

      <div className="tab-panels">
        {active ? (
          <div className="tab-panel">
            {typeof active.render === "function" ? active.render() : active.content}
          </div>
        ) : null}
      </div>
    </div>
  );
}