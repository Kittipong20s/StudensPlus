// src/components/features/leave/StatusChip.jsx
import React from "react";

export default function StatusChip({ status }) {
  let color = "#6b7280"; // เทา
  if (status === "อนุมัติ") color = "#10b981";      // เขียว
  else if (status === "ปฏิเสธ") color = "#ef4444";  // แดง
  else if (status === "รออนุมัติ") color = "#f59e0b"; // เหลือง

  const style = {
    display: "inline-block",
    padding: "2px 8px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "600",
    color: "white",
    backgroundColor: color,
  };

  return <span style={style}>{status}</span>;
}