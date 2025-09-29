// src/components/forms/TextField.jsx
import React from "react";

export default function TextField({ label, name, value, onChange, type = "text", placeholder }) {
  return (
    <label className="form-field">
      {label && <span className="form-label">{label}</span>}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="form-input"
      />
    </label>
  );
}