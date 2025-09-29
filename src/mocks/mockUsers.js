// src/mocks/mockUsers.js
// Mock users database สำหรับทดสอบระบบ login

export const mockUsers = [
  // Admin Account (ตรงกับ Backend)
  {
    id: 1,
    username: 'Admin',
    password: '1234',
    email: 'admin@school.com',
    role: 'admin',
    profile: {
      prefix: 'นาย',
      first_name: 'ผู้ดูแลระบบ',
      last_name: 'โรงเรียน',
      position: 'ผู้อำนวยการ',
      phone: '02-123-4567'
    }
  },
  
  // Teacher Account 1
  {
    id: 2,
    username: 'teacher01',
    password: 'teacher123',
    email: 'teacher01@school.com',
    role: 'teacher',
    profile: {
      prefix: '',
      first_name: '',
      last_name: '',
      position: '',
      teacher_code: '',
      phone: '',
      assigned_classes: [], // ชั้นที่สอน
      homeroom_class: '' // ชั้นประจำ
    }
  },
  
  // Teacher Account 2
  {
    id: 3,
    username: 'teacher02',
    password: 'teacher123',
    email: 'teacher02@school.com',
    role: 'teacher',
    profile: {
      prefix: '',
      first_name: '',
      last_name: '',
      position: '',
      teacher_code: '',
      phone: '',
      assigned_classes: [],
      homeroom_class: ''
    }
  },
  
  // Parent accounts จะถูกสร้างผ่านการลงทะเบียนเท่านั้น
  // ไม่มี mock data สำหรับ parent
];

// ฟังก์ชันค้นหา user จาก username/password
export function findUserByCredentials(username, password) {
  return mockUsers.find(user => 
    user.username === username && user.password === password
  );
}

// ฟังก์ชันค้นหา user จาก ID
export function findUserById(id) {
  return mockUsers.find(user => user.id === id);
}

// ฟังก์ชันสร้าง JWT mock token
export function createMockJWT(user) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  };
  
  // Simple base64 encoding (for mock purposes only)
  const encodedHeader = btoa(JSON.stringify(header));
  const encodedPayload = btoa(JSON.stringify(payload));
  const signature = 'mock-signature';
  
  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

// Export ข้อมูล demo accounts สำหรับแสดงใน UI
export const demoAccounts = [
  {
    role: 'admin',
    username: 'Admin',
    password: '1234',
    label: '👑 ผู้ดูแลระบบ',
    description: 'เข้าถึงฟีเจอร์ทั้งหมด'
  },
  {
    role: 'teacher',
    username: 'teacher01',
    password: 'teacher123', 
    label: '👨‍🏫 ครู',
    description: 'จัดการนักเรียนในชั้นที่สอน'
  },
  // ผู้ปกครองต้องลงทะเบียนใหม่ ไม่มี demo account
];