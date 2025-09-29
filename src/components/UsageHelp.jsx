import React from 'react';

/**
 * UsageHelp
 * props:
 * - title?: string
 * - steps: string[]
 * - notes?: string[]
 * - style?: React.CSSProperties
 */
export default function UsageHelp({ title = 'วิธีการใช้งาน', steps = [], notes = [], style }) {
  return (
    <div
      className="usage-help"
      style={{
        border: '1px dashed #cbd5e1',
        background: '#f8fafc',
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
        ...style,
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>

      {steps?.length > 0 && (
        <ol style={{ paddingLeft: 18, margin: '6px 0 10px' }}>
          {steps.map((s, i) => (
            <li key={i} style={{ marginBottom: 4 }}>{s}</li>
          ))}
        </ol>
      )}

      {notes?.length > 0 && (
        <div style={{ fontSize: 13, color: '#475569' }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>หมายเหตุ</div>
          <ul style={{ paddingLeft: 18, margin: 0 }}>
            {notes.map((n, i) => (
              <li key={i} style={{ marginBottom: 2 }}>{n}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}