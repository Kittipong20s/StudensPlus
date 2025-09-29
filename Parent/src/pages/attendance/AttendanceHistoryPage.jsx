import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { attendanceApi } from "../../api/attendanceApi";
import { childrenApi } from "../../api/childrenApi";
import AttendanceTable from "../../components/features/attendance/AttendanceTable";

export default function AttendanceHistoryPage() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const preChildId = params.get("childId") || "";

  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState(preChildId);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [resp, setResp] = useState({ rows: [], total: 0, pageSize: 20 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    childrenApi.list().then(setChildren);
  }, []);

  useEffect(() => {
    setLoading(true);
    attendanceApi.history({ childId, from: dateFrom, to: dateTo, page, pageSize: 20 })
      .then(setResp)
      .finally(() => setLoading(false));
  }, [childId, dateFrom, dateTo, page]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(resp.total / resp.pageSize)), [resp]);

  return (
    <div>
      <h1>ประวัติการเข้า–ออก</h1>
      <div className="filter-bar" style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <select value={childId} onChange={e => { setChildId(e.target.value); setPage(1); }}>
          <option value="">— บุตรหลานทั้งหมด —</option>
          {children.map(c => <option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} />
        <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} />
        <button className="btn btn-outline" onClick={() => setPage(1)}>ค้นหา</button>
      </div>

      {loading ? <div>กำลังโหลด...</div> : <AttendanceTable rows={resp.rows} />}

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button className="btn btn-outline" disabled={page<=1} onClick={() => setPage(p => Math.max(1, p-1))}>ก่อนหน้า</button>
        <div style={{ alignSelf: "center" }}>หน้า {page} / {totalPages}</div>
        <button className="btn btn-outline" disabled={page>=totalPages} onClick={() => setPage(p => p+1)}>ถัดไป</button>
      </div>
    </div>
  );
}