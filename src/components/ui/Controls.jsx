// src/components/ui/Controls.jsx
import React from 'react';

export function Label(props) {
  return <label {...props} />;
}

export function Button({ variant, className, ...props }) {
  const base =
    variant === 'secondary' ? 'btn secondary' :
    variant === 'danger'    ? 'btn danger'    :
    'btn';
  const cls = [base, className].filter(Boolean).join(' ');
  return <button className={cls} {...props} />;
}

export function Select({ className, ...props }) {
  // ถ้าโปรเจกต์คุณมีคลาสพื้นฐานสำหรับ select เช่น 'input' หรือ 'select'
  const cls = ['input', className].filter(Boolean).join(' ');
  return <select className={cls} {...props} />;
}

export function Textarea({ className, ...props }) {
  const cls = ['input', className].filter(Boolean).join(' ');
  return <textarea className={cls} {...props} />;
}

/* ✅ FIX: input[type="date"] แปลงให้เป็น YYYY-MM-DD เสมอ
   ✅ คงสไตล์ด้วยการใส่คลาสพื้นฐาน 'input' และ merge className เดิม */
export function Input({ type = 'text', value, className, ...rest }) {
  const toDateOnly = (v) => {
    if (v == null || v === '') return '';
    if (v instanceof Date && !isNaN(v)) return v.toISOString().slice(0, 10);
    const s = String(v).replace(/\//g, '-');
    const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : '';
  };

  const val = type === 'date' ? toDateOnly(value) : (value ?? '');
  const cls = ['input', className].filter(Boolean).join(' ');

  return <input type={type} value={val} className={cls} {...rest} />;
}