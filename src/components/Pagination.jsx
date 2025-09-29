// src/components/Pagination.jsx
import React from 'react';

export default function Pagination({ page, pageSize, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const set = (p) => onChange && onChange(Math.min(Math.max(1, p), pages));

  if (pages <= 1) return null;

  const buttonStyle = {
    padding: '8px 12px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    color: '#374151',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    minWidth: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  const disabledButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#f9fafb',
    color: '#9ca3af',
    cursor: 'not-allowed',
    border: '1px solid #e5e7eb'
  };

  const activeButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#059669',
    color: 'white',
    border: '1px solid #059669'
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginTop: '20px',
      justifyContent: 'center'
    }}>
      <button
        onClick={() => set(1)}
        disabled={page <= 1}
        style={page <= 1 ? disabledButtonStyle : buttonStyle}
      >
        {'<<'}
      </button>
      <button
        onClick={() => set(page - 1)}
        disabled={page <= 1}
        style={page <= 1 ? disabledButtonStyle : buttonStyle}
      >
        {'<'}
      </button>
      <span style={{
        padding: '8px 16px',
        fontSize: '14px',
        fontWeight: '500',
        color: '#374151'
      }}>
        หน้า {page} / {pages}
      </span>
      <button
        onClick={() => set(page + 1)}
        disabled={page >= pages}
        style={page >= pages ? disabledButtonStyle : buttonStyle}
      >
        {'>'}
      </button>
      <button
        onClick={() => set(pages)}
        disabled={page >= pages}
        style={page >= pages ? disabledButtonStyle : buttonStyle}
      >
        {'>>'}
      </button>
    </div>
  );
}