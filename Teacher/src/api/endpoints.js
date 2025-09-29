// รวบรวม path ของทุก resource จาก .env ไว้ที่เดียว
// ช่วยให้หน้าแต่ละหน้า import จากที่นี่ ไม่ต้องฮาร์ดโค้ด

const env = import.meta.env;

// ดึง path จาก .env ถ้าไม่ใส่ ให้มีค่า fallback ที่ใช้ทั่วไป
function p(name, fallback) {
  const v = (env[name] || '').trim();
  if (!v) return fallback;
  return v.startsWith('/') ? v : `/${v}`;
}

export const EP = {
  // ----- Auth / Me -----
  AUTH_LOGIN: p('VITE_API_AUTH_LOGIN_PATH', '/auth/login'),
  AUTH_ME: p('VITE_API_AUTH_ME_PATH', '/auth/me'),
  AUTH_REFRESH: p('VITE_API_AUTH_REFRESH_PATH', '/auth/refresh'),

  // ----- Dashboard / รายวัน -----
  DASHBOARD: p('VITE_API_DASHBOARD_PATH', '/dashboard/summary'),
  STUDENTS: p('VITE_API_STUDENT_PATH', '/homerooms'), // Teacher can access homerooms
  ATTENDANCE: p('VITE_API_ATTENDANCE_PATH', '/attendance'),
  CALENDAR: p('VITE_API_CALENDAR_PATH', '/calendar/school'), // Specific calendar type

  // ----- Summary / สรุปรายงาน -----
  SUMMARY: p('VITE_API_SUMMARY_PATH', '/dashboard/summary'),
  SUMMARY_EXPORT_CSV: p('VITE_API_SUMMARY_PATH', '/dashboard/summary') + '/export/csv',
  SUMMARY_EXPORT_XLSX: p('VITE_API_SUMMARY_PATH', '/dashboard/summary') + '/export/xlsx',

  // ----- Announcements -----
  ANNOUNCEMENTS: p('VITE_API_ANNOUNCEMENTS_PATH', '/announcements'),

  // ----- Leave Requests -----
  LEAVE_REQUESTS: p('VITE_API_LEAVE_REQUESTS_PATH', '/leave-requests'),

  // ----- Profile -----
  PROFILE: p('VITE_API_PROFILE_PATH', '/auth/me'),
  PROFILE_CHANGE_PASSWORD: p('VITE_API_PROFILE_PATH', '/profile') + '/change-password',
};