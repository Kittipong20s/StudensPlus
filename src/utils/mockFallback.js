// src/utils/mockFallback.js
// Mock fallback for development when API is unavailable

const mockStudents = [
  {
    id: 1,
    national_id: '1234567890123',
    student_id: 'STU001',
    prefix: 'เด็กชาย',
    first_name: 'สมชาย',
    last_name: 'ใจดี',
    birth_date: '2010-05-15',
    education_stage: 'ประถมศึกษา',
    grade: 'ประถมศึกษาปีที่ 1',
    room: '1',
    address: '123/45 หมู่ 5 ต.ทดสอบ อ.เมือง จ.กรุงเทพ',
    phone: '0812345678',
    status: 'กำลังศึกษา',
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    national_id: '2345678901234',
    student_id: 'STU002',
    prefix: 'เด็กหญิง',
    first_name: 'สมใส',
    last_name: 'รักดี',
    birth_date: '2011-07-20',
    education_stage: 'ประถมศึกษา',
    grade: 'ประถมศึกษาปีที่ 2',
    room: '1',
    address: '99/1 ถนนหลัก เขตเมือง กรุงเทพฯ',
    phone: '0898765432',
    status: 'กำลังศึกษา',
    created_at: '2024-01-01T00:00:00Z'
  }
];

const mockData = {
  students: [...mockStudents]
};

export const getStudents = () => {
  console.log('[MOCK] Returning mock students data');
  return mockData.students;
};

export const addStudent = (student) => {
  const newId = Math.max(...mockData.students.map(s => s.id), 0) + 1;
  const newStudent = {
    ...student,
    id: newId,
    created_at: new Date().toISOString()
  };
  mockData.students.push(newStudent);
  console.log('[MOCK] Added student:', newStudent);
  return newStudent;
};

export const shouldUseMockFallback = () => {
  return true; // Enable mock fallback for development
};

export default {
  getStudents,
  addStudent,
  shouldUseMockFallback
};