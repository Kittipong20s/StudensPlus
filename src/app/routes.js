// src/app/routes.js

// เส้นทางหลักของแอป
export const ROUTES = {
  // Auth - Role-based login pages
  LOGIN: '/login',                       // หน้าเลือก role (Landing page)
  LOGIN_ADMIN: '/login/admin',           // หน้า login สำหรับผู้ดูแลระบบ
  LOGIN_TEACHER: '/login/teacher',       // หน้า login สำหรับครู
  LOGIN_PARENT: '/login/parent',         // หน้า login สำหรับผู้ปกครอง
  REGISTER: '/register',                 // เส้นทางสมัครสมาชิก

  // Dashboards
  ADMIN_DASHBOARD: '/admin',
  TEACHER_DASHBOARD: '/teacher',
  PARENT_DASHBOARD: '/parent',

  // Main
  SCHOOL: '/school',
  TEACHERS: '/teachers',
  STUDENTS: '/students',
  HOMEROOM: '/homerooms',
  CALENDAR: '/calendar',
  MOVE_STUDENTS: '/move-students',
  LEAVE_REPORT: '/leave-report',
  ANNOUNCEMENTS: '/announcements',

  // Settings (กลุ่มเมนูย่อย) - ใช้ admin prefix
  SETTINGS: '/admin/settings',                       // ใช้เป็นหัวข้อ/redirect (ไม่แสดงใน NAV)
  SETTINGS_CODES: '/admin/settings/codes',           // จำนวนหลักรหัส (ครู/นักเรียน)
  SETTINGS_TA: '/admin/settings/teacher-accounts',   // สร้างบัญชีเข้าสู่ระบบสำหรับครู
};

// รายการเมนูซ้าย (ไม่ใส่ LOGIN/REGISTER ที่นี่)
export const NAV_ITEMS = [
  { path: ROUTES.SCHOOL,       label: 'ตั้งค่าโรงเรียน' },
  { path: ROUTES.TEACHERS,     label: 'เพิ่มรายชื่อคุณครู' },
  { path: ROUTES.STUDENTS,     label: 'เพิ่มรายชื่อนักเรียน' },
  { path: ROUTES.HOMEROOM,     label: 'กำหนดครูประจำชั้น' },
  { path: ROUTES.CALENDAR,     label: 'กำหนดปฏิทินการศึกษา' },
  { path: ROUTES.MOVE_STUDENTS,label: 'ย้ายห้องเรียน' },
  { path: ROUTES.LEAVE_REPORT, label: 'สรุปรายงาน' },
  { path: ROUTES.ANNOUNCEMENTS,label: 'ประกาศ' },

  // กลุ่มเมนู: การตั้งค่า (ไม่มี path — ใช้กดเพื่อกาง/ยุบเมนูย่อยใน Sidebar)
  {
    label: 'การตั้งค่า',
    key: 'settings', // ใช้ใน Sidebar สำหรับ toggle กลุ่ม
    children: [
      { path: ROUTES.SETTINGS_CODES, label: 'จำนวนหลักรหัส (ครู/นักเรียน)' },
      { path: ROUTES.SETTINGS_TA,    label: 'สร้างบัญชีเข้าสู่ระบบสำหรับครู' },
    ],
  },
];