// src/features/calendar/CalendarApi.js
import http from '../../api/http';

const BASE = (import.meta.env.VITE_API_CALENDAR_PATH || '/calendar').replace(/\/+$/, '');

function normalizeItem(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const id = raw.id ?? raw._id ?? raw.calendar_id ?? undefined;
  const type =
    raw.type || raw.kind || raw.category_type ||
    (raw.semester || raw.academic_year || raw.open_date || raw.close_date
      ? 'normal'
      : (raw.name || raw.start_date || raw.end_date)
      ? 'holiday'
      : (raw.title || raw.date || raw.start_time || raw.end_time)
      ? 'event'
      : 'unknown');

  return {
    id, type,
    // normal
    semester: raw.semester ?? raw.term ?? '',
    academic_year: raw.academic_year ?? raw.year ?? '',
    open_date: raw.open_date ?? raw.start_date ?? '',
    close_date: raw.close_date ?? raw.end_date ?? '',
    time_in: raw.time_in ?? raw.start_time ?? '',
    time_out: raw.time_out ?? raw.end_time ?? '',
    // holiday
    name: raw.name ?? '',
    // event
    title: raw.title ?? raw.name ?? '',
    date: raw.date ?? '',
    category: raw.category ?? '',
    // common
    note: raw.note ?? raw.remark ?? '',
    range_start: raw.range_start ?? '',
    range_end: raw.range_end ?? '',
    start_time: raw.start_time ?? raw.time_in ?? '',
    end_time: raw.end_time ?? raw.time_out ?? '',
  };
}

async function listFromSplitEndpoints() {
  const [normals, holidays, events] = await Promise.all([
    http.get(`${BASE}/normals`).catch(() => []),
    http.get(`${BASE}/holidays`).catch(() => []),
    http.get(`${BASE}/events`).catch(() => []),
  ]);

  const a1 = (Array.isArray(normals) ? normals : []).map((it) => normalizeItem({ ...it, type: 'normal' }));
  const a2 = (Array.isArray(holidays) ? holidays : []).map((it) => normalizeItem({ ...it, type: 'holiday' }));
  const a3 = (Array.isArray(events) ? events : []).map((it) => normalizeItem({ ...it, type: 'event' }));

  return [...a1, ...a2, ...a3];
}

const CalendarApi = {
  // ✅ ฝั่ง BE ไม่มี GET /calendar → ใช้แบบแยกอย่างเดียว
  async list() {
    return await listFromSplitEndpoints();
  },

  async detail(id) {
    const res = await http.get(`${BASE}/${id}`);
    return normalizeItem(res);
  },

  // create / update ตามชนิด (ตรงกับ BE)
  createNormal: (payload) => http.post(`${BASE}/normals`, payload),
  updateNormal: (id, payload) => http.put(`${BASE}/normals/${id}`, payload),

  createHoliday: (payload) => http.post(`${BASE}/holidays`, payload),
  updateHoliday: (id, payload) => http.put(`${BASE}/holidays/${id}`, payload),

  createEvent: (payload) => http.post(`${BASE}/events`, payload),
  updateEvent: (id, payload) => http.put(`${BASE}/events/${id}`, payload),

  // ลบ: ต้องรู้ type → เลือก endpoint ให้ถูก
  async remove(id, type) {
    if (type === 'normal')   return http.del(`${BASE}/normals/${id}`);
    if (type === 'holiday')  return http.del(`${BASE}/holidays/${id}`);
    if (type === 'event')    return http.del(`${BASE}/events/${id}`);
    // ถ้าไม่รู้ type: พยายามลบทุกชนิด (ปล่อย error เงียบ)
    await http.del(`${BASE}/normals/${id}`).catch(() => {});
    await http.del(`${BASE}/holidays/${id}`).catch(() => {});
    await http.del(`${BASE}/events/${id}`).catch(() => {});
    return true;
  },
};

export default CalendarApi;