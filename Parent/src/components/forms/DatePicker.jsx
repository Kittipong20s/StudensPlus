// src/components/forms/DatePicker.jsx
import React from "react";

export default function DatePicker({ label, name, value, onChange }) {
  return (
    <label className="form-field">
      {label && <span className="form-label">{label}</span>}
      <input
        type="date"
        name={name}
        value={value}
        onChange={onChange}
        className="form-input"
      />
    </label>
  );
}