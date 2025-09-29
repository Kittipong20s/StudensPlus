import http from '../../api/http';

const MOVES = import.meta.env.VITE_API_MOVES_PATH || '/moves';

// ปรับ field ให้เข้ารูปแบบเดียวกัน
function normalizeMove(row = {}) {
  const id        = row.id ?? row.move_id ?? row._id ?? row.uuid;
  const moveDate  = row.moveDate ?? row.move_date ?? row.date ?? '';
  const fromYear  = row.fromYear ?? row.from_year ?? '';
  const fromGrade = row.fromGrade ?? row.from_grade ?? '';
  const fromRoom  = String(row.fromRoom ?? row.from_room ?? '');
  const toYear    = row.toYear ?? row.to_year ?? '';
  const toGrade   = row.toGrade ?? row.to_grade ?? '';
  const toRoom    = String(row.toRoom ?? row.to_room ?? '');
  const type      = row.type ?? row.move_type ?? '';
  const note      = row.note ?? row.remark ?? '';

  let students = Array.isArray(row.students) ? row.students
              : Array.isArray(row.student_list) ? row.student_list
              : [];
  if (students.length && typeof students[0] !== 'object') {
    students = students.map(sid => ({ id: sid }));
  }

  const fromDisplay = `${fromYear || ''}–${fromGrade || ''}${fromRoom ? ` ${fromRoom}` : ''}`.trim();
  const toDisplay   = `${toYear   || ''}–${toGrade   || ''}${toRoom   ? ` ${toRoom}`   : ''}`.trim();

  return { id, type, moveDate, fromYear, fromGrade, fromRoom, toYear, toGrade, toRoom, note, students, fromDisplay, toDisplay };
}

const MoveApi = {
  async list() {
    const res = await http.get(MOVES);
    const arr =
      Array.isArray(res)          ? res :
      Array.isArray(res?.data)    ? res.data :
      Array.isArray(res?.items)   ? res.items :
      Array.isArray(res?.results) ? res.results : [];
    return arr.map(normalizeMove);
  },

  // ⭐ ดึงรายละเอียด 1 รายการ (มี fallback)
  async detail(id) {
    try {
      const res = await http.get(`${MOVES}/${id}`);
      const row = Array.isArray(res) ? res[0] : (res?.data || res?.item || res);
      return row ? normalizeMove(row) : null;
    } catch (e) {
      // ถ้า BE ไม่ยอมรับ GET ให้ลอง POST /moves/detail
      if (e?.status === 405) {
        const path = import.meta.env.VITE_API_MOVES_DETAIL_PATH || `${MOVES}/detail`;
        const res2 = await http.post(path, { id });
        const row2 = Array.isArray(res2) ? res2[0] : (res2?.data || res2?.item || res2);
        return row2 ? normalizeMove(row2) : null;
      }
      // ถ้าเป็น 404 (ไม่พบข้อมูล) ให้ return null แทนการ throw error
      if (e?.status === 404) {
        return null;
      }
      throw e;
    }
  },

  create(payload) { return http.post(MOVES, payload); },
  update(id, payload) {
    const path = id != null ? `${MOVES}/${id}` : MOVES;
    const body = id != null ? { id, ...payload } : payload;
    return http.put(path, body);
  },
  remove(id) { return http.del(`${MOVES}/${id}`); },
};

export default MoveApi;