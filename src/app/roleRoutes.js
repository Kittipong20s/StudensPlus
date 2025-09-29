// src/app/roleRoutes.js
// Role-based routing definitions

export const ADMIN_ROUTES = {
  // Admin Dashboard
  DASHBOARD: '/admin',
  
  // Admin Management Pages
  SCHOOL: '/admin/school',
  TEACHERS: '/admin/teachers',
  STUDENTS: '/admin/students',
  HOMEROOM: '/admin/homeroom',
  CALENDAR: '/admin/calendar',
  MOVE_STUDENTS: '/admin/move-students',
  LEAVE_REPORT: '/admin/leave-report',
  ANNOUNCEMENTS: '/admin/announcements',
  
  // Admin Settings
  SETTINGS: '/admin/settings',
  SETTINGS_CODES: '/admin/settings/codes',
  SETTINGS_TA: '/admin/settings/teacher-accounts',
};

export const TEACHER_ROUTES = {
  // Teacher Dashboard (เช็คชื่อ)
  DASHBOARD: '/teacher',
  
  // Teacher Pages (จาก Teacher โฟล์เดอร์)
  SUMMARY: '/teacher/summary',
  LEAVE_REQUESTS: '/teacher/leaves',
  ANNOUNCEMENTS: '/teacher/announcements',
  PROFILE: '/teacher/profile',
};

export const PARENT_ROUTES = {
  // Parent Dashboard
  DASHBOARD: '/parent',
  
  // Parent Pages (จาก Parent โฟล์เดอร์)
  CHILDREN_CONNECT: '/parent/children/connect',
  CHILDREN_LIST: '/parent/children/list',
  CHILDREN_VERIFY: '/parent/children/verify/:childId',
  CHILDREN_REPORT: '/parent/children/report',
  
  ATTENDANCE_HISTORY: '/parent/attendance/history',
  
  LEAVE_REQUEST: '/parent/leave/request',
  LEAVE_HISTORY: '/parent/leave/history',
  
  NOTIFICATIONS_INBOX: '/parent/notifications/inbox',
  NOTIFICATIONS_SETTINGS: '/parent/notifications/settings',
  
  NEWS_LIST: '/parent/news',
  NEWS_DETAIL: '/parent/news/:id',
  
  SETTINGS_PROFILE: '/parent/settings/profile',
  SETTINGS_APP: '/parent/settings/app',
  SETTINGS_PRIVACY: '/parent/settings/privacy',
  SETTINGS_ACCOUNT: '/parent/settings/account',
};

// Navigation Items สำหรับแต่ละ Role
export const ADMIN_NAV_ITEMS = [
  { path: ADMIN_ROUTES.SCHOOL, label: 'ตั้งค่าโรงเรียน' },
  { path: ADMIN_ROUTES.TEACHERS, label: 'เพิ่มรายชื่อคุณครู' },
  { path: ADMIN_ROUTES.STUDENTS, label: 'เพิ่มรายชื่อนักเรียน' },
  { path: ADMIN_ROUTES.HOMEROOM, label: 'กำหนดครูประจำชั้น' },
  { path: ADMIN_ROUTES.CALENDAR, label: 'กำหนดปฏิทินการศึกษา' },
  { path: ADMIN_ROUTES.MOVE_STUDENTS, label: 'ย้ายห้องเรียน' },
  { path: ADMIN_ROUTES.LEAVE_REPORT, label: 'สรุปรายงาน' },
  { path: ADMIN_ROUTES.ANNOUNCEMENTS, label: 'ประกาศ' },
  {
    label: 'การตั้งค่า',
    key: 'settings',
    children: [
      { path: ADMIN_ROUTES.SETTINGS_CODES, label: 'จำนวนหลักรหัส (ครู/นักเรียน)' },
      { path: ADMIN_ROUTES.SETTINGS_TA, label: 'สร้างบัญชีเข้าสู่ระบบสำหรับครู' },
    ],
  },
];

export const TEACHER_NAV_ITEMS = [
  { path: TEACHER_ROUTES.DASHBOARD, label: 'ภาพรวม (เช็คชื่อ)' },
  { path: TEACHER_ROUTES.SUMMARY, label: 'สรุปรายงาน' },
  { path: TEACHER_ROUTES.LEAVE_REQUESTS, label: 'คำร้องลา' },
  { path: TEACHER_ROUTES.ANNOUNCEMENTS, label: 'ประกาศ' },
  { path: TEACHER_ROUTES.PROFILE, label: 'โปรไฟล์ & รหัสผ่าน' },
];

export const PARENT_NAV_ITEMS = [
  { path: PARENT_ROUTES.DASHBOARD, label: 'หน้าแรก' },
  {
    label: 'บุตรหลาน',
    key: 'children',
    children: [
      { path: PARENT_ROUTES.CHILDREN_CONNECT, label: 'เชื่อมต่อบุตรหลาน' },
      { path: PARENT_ROUTES.CHILDREN_LIST, label: 'รายชื่อบุตรหลาน' },
    ],
  },
  { path: PARENT_ROUTES.ATTENDANCE_HISTORY, label: 'ประวัติการเข้า-ออก' },
  {
    label: 'การลา',
    key: 'leave',
    children: [
      { path: PARENT_ROUTES.LEAVE_REQUEST, label: 'ส่งคำร้องลา' },
      { path: PARENT_ROUTES.LEAVE_HISTORY, label: 'ประวัติการลา' },
    ],
  },
  {
    label: 'การแจ้งเตือน',
    key: 'notifications',
    children: [
      { path: PARENT_ROUTES.NOTIFICATIONS_INBOX, label: 'กล่องข้อความ' },
      { path: PARENT_ROUTES.NOTIFICATIONS_SETTINGS, label: 'ตั้งค่าการแจ้งเตือน' },
    ],
  },
  { path: PARENT_ROUTES.NEWS_LIST, label: 'ข่าวสาร' },
  {
    label: 'การตั้งค่า',
    key: 'settings',
    children: [
      { path: PARENT_ROUTES.SETTINGS_PROFILE, label: 'ข้อมูลส่วนตัว' },
      { path: PARENT_ROUTES.SETTINGS_PRIVACY, label: 'ความเป็นส่วนตัว' },
      { path: PARENT_ROUTES.SETTINGS_ACCOUNT, label: 'บัญชีผู้ใช้' },
    ],
  },
];

// Helper function สำหรับ role-based redirect
export function getRoleBasedRoute(role) {
  switch (role) {
    case 'admin':
      return ADMIN_ROUTES.DASHBOARD;
    case 'teacher':
      return TEACHER_ROUTES.DASHBOARD;
    case 'parent':
      return PARENT_ROUTES.DASHBOARD;
    default:
      return '/login'; // redirect ไป login landing page เมื่อไม่มี role
  }
}

// Helper function สำหรับ role-based navigation
export function getRoleBasedNavItems(role) {
  switch (role) {
    case 'admin':
      return ADMIN_NAV_ITEMS;
    case 'teacher':
      return TEACHER_NAV_ITEMS;
    case 'parent':
      return PARENT_NAV_ITEMS;
    default:
      return ADMIN_NAV_ITEMS; // fallback
  }
}