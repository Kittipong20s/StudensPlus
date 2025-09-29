// Mock attendance: เก็บรายการเข้า-ออกย้อนหลัง (ตัวอย่าง 7 วัน)
const LS_ATT = "mock_attendance";
function seedAttendance() {
  const today = new Date();
  const mk = (id, d, s, ci, co) => ({ id, childId: s, date: d, status: ci ? "มาเรียน" : "ขาด", checkIn: ci, checkOut: co });
  const fmt = (dt) => dt.toISOString().slice(0,10);

  const days = [...Array(10)].map((_,i) => {
    const dt = new Date(today); dt.setDate(today.getDate()-i);
    return fmt(dt);
  });

  // สุ่มเบาๆ
  const data = [];
  let idx = 1;
  for (const d of days) {
    data.push(mk(`A${idx++}`, d, "STU001", "07:4" + (idx%10), "15:3" + (idx%10)));
    data.push(mk(`A${idx++}`, d, "STU002", idx%3===0 ? null : "07:5" + (idx%10), idx%3===0 ? null : "15:2" + (idx%10)));
  }
  localStorage.setItem(LS_ATT, JSON.stringify(data));
  return data;
}
function readAtt() {
  const raw = localStorage.getItem(LS_ATT);
  if (!raw) return seedAttendance();
  try { return JSON.parse(raw); } catch { return seedAttendance(); }
}
function delay(ms=200){ return new Promise(r=>setTimeout(r,ms)); }

export const attendanceApi = {
  async history({ childId, from, to, page=1, pageSize=20 }) {
    await delay();
    let rows = readAtt();
    if (childId) rows = rows.filter(r => r.childId === childId);
    if (from) rows = rows.filter(r => r.date >= from);
    if (to) rows = rows.filter(r => r.date <= to);
    rows.sort((a,b) => (a.date < b.date ? 1 : -1)); // ใหม่ก่อน
    const start = (page-1)*pageSize;
    const slice = rows.slice(start, start+pageSize);
    return { rows: slice, total: rows.length, page, pageSize };
  }
};