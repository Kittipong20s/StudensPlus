// src/utils/roleRouting.js
// จัดการ routing ตาม role ของผู้ใช้

export const USER_ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher', 
  PARENT: 'parent'
};

// หน้าแรกหลัง login สำหรับแต่ละ role
export const ROLE_HOME_ROUTES = {
  [USER_ROLES.ADMIN]: '/admin',
  [USER_ROLES.TEACHER]: '/teacher', 
  [USER_ROLES.PARENT]: '/parent'
};

// ฟีเจอร์ที่แต่ละ role เข้าถึงได้
export const ROLE_FEATURES = {
  [USER_ROLES.ADMIN]: {
    canAccessTeacherManagement: true,
    canAccessStudentManagement: true,
    canAccessSchoolSettings: true,
    canCreateTeacherAccounts: true,
    canManageCalendar: true,
    canViewReports: true,
    canManageRooms: true
  },
  
  [USER_ROLES.TEACHER]: {
    canAccessStudentManagement: true, // เฉพาะนักเรียนในความรับผิดชอบ
    canViewCalendar: true,
    canMarkAttendance: true,
    canViewReports: true, // เฉพาะของตัวเอง
    canManageGrades: true,
    canAccessHomeroom: true
  },
  
  [USER_ROLES.PARENT]: {
    canViewStudentInfo: true, // เฉพาะลูกของตัวเอง
    canViewCalendar: true,
    canViewAttendance: true, // เฉพาะลูกของตัวเอง
    canViewGrades: true, // เฉพาะลูกของตัวเอง
    canCommunicateWithTeacher: true,
    canUpdateProfile: true
  }
};

// ตรวจสอบว่า role สามารถเข้าถึงฟีเจอร์ได้หรือไม่
export function canAccessFeature(userRole, featureName) {
  const roleFeatures = ROLE_FEATURES[userRole];
  return roleFeatures ? !!roleFeatures[featureName] : false;
}

// ได้ route หลักสำหรับ role
export function getHomeRouteForRole(role) {
  return ROLE_HOME_ROUTES[role] || '/login';
}

// ตรวจสอบว่าเป็น role ที่ถูกต้องหรือไม่
export function isValidRole(role) {
  return Object.values(USER_ROLES).includes(role);
}

// ได้ชื่อ role ที่แสดงผล
export function getRoleDisplayName(role) {
  switch (role) {
    case USER_ROLES.ADMIN:
      return 'ผู้ดูแลระบบ';
    case USER_ROLES.TEACHER:
      return 'คุณครู';
    case USER_ROLES.PARENT:
      return 'ผู้ปกครอง';
    default:
      return 'ไม่ระบุ';
  }
}