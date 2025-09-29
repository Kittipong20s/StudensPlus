import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { leaveApi } from "../../api/leaveApi";
import { childrenApi } from "../../api/childrenApi";
import StatusChip from "../../components/features/leave/StatusChip";

export default function LeaveHistoryPage() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const preChildId = params.get("childId") || "";

  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState(preChildId);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { childrenApi.list().then(setChildren); }, []);
  useEffect(() => {
    setLoading(true);
    leaveApi.history(childId).then(setRows).finally(() => setLoading(false));
  }, [childId]);

  return (
    <div>
      <h1>ประวัติการลา</h1>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <select value={childId} onChange={e => setChildId(e.target.value)}>
          <option value="">— บุตรหลานทั้งหมด —</option>
          {children.map(c => <option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}
        </select>
      </div>

      {loading ? (
        <div>กำลังโหลด...</div>
      ) : rows.length === 0 ? (
        <div>ยังไม่มีคำร้องลา</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>วันที่</th><th>ประเภท</th><th>ครึ่งวัน</th><th>ช่วงเวลา</th><th>หมายเหตุ</th><th>สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.dateFrom} {r.dateTo && r.dateTo !== r.dateFrom ? `– ${r.dateTo}` : ""}</td>
                <td>{r.leaveType}</td>
                <td>{r.halfDay ? "ใช่" : "ไม่ใช่"}</td>
                <td>{r.halfDay ? `${r.timeFrom || "-"} – ${r.timeTo || "-"}` : "-"}</td>
                <td>{r.note || "-"}</td>
                <td><StatusChip status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}