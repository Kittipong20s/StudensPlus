// src/components/forms/TimePicker.jsx
import React from "react";

export default function TimePicker({ label, name, value, onChange, disabled }) {
  return (
    <label className="form-field">
      {label && <span className="form-label">{label}</span>}
      <input
        type="time"
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="form-input"
      />
    </label>
  );
}