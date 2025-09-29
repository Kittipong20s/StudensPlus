// src/components/features/attendance/AttendanceTable.jsx
import React from "react";

export default function AttendanceTable({ rows = [] }) {
  if (!rows || rows.length === 0) {
    return <div>ไม่มีข้อมูลการเข้า–ออก</div>;
  }

  return (
    <table className="table">
      <thead>
        <tr>
          <th>วันที่</th>
          <th>รหัสนักเรียน</th>
          <th>สถานะ</th>
          <th>เวลาเข้า</th>
          <th>เวลาออก</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td>{r.date}</td>
            <td>{r.childId}</td>
            <td>{r.status}</td>
            <td>{r.checkIn || "-"}</td>
            <td>{r.checkOut || "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}