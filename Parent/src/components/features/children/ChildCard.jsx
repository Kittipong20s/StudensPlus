// src/components/features/children/ChildCard.jsx
import React from "react";

export default function ChildCard({ child }) {
  if (!child) return null;

  return (
    <div className="child-card">
      <strong>{child.name || "ไม่ระบุชื่อ"}</strong>
      <div>รหัส: {child.id || "-"}</div>
      <div>ชั้น/ห้อง: {child.grade || "-"}</div>
    </div>
  );
}