// src/features/teachers/teacherSchema.js

// ✅ คำนำหน้าที่อนุญาตให้ใช้ (ให้ฟอร์มเอาไปใช้เป็นรายการเมนูได้)
export const ALLOWED_PREFIXES = ['นาย', 'นาง', 'นางสาว', 'ว่าที่ รต.', 'ดร.'];

// ✅ Normalize ข้อมูลครู
export function normalizeTeacher(data = {}) {
  const rawPrefix = String(data.prefix || '').trim();
  const prefix = ALLOWED_PREFIXES.includes(rawPrefix) ? rawPrefix : ''; // กันค่าที่ไม่อยู่ในรายการ

  return {
    teacher_code: (data.teacher_code || '').trim(),
    prefix,
    first_name: (data.first_name || '').trim(),
    last_name: (data.last_name || '').trim(),
    phone: (data.phone || '').trim(),
    email: (data.email || '').trim(),
    position: (data.position || '').trim(),
    id: data.id || undefined,
  };
}

// ✅ Validate ข้อมูลครู
export function validateTeacher(teacher = {}, { existsCode = false, existsEmail = false } = {}) {
  const errors = {};

  // ดึง limit ความยาวรหัสครูจาก localStorage
  let limit = 0;
  try {
    const raw = localStorage.getItem('school_info');
    const school = raw ? JSON.parse(raw) : null;
    const cl = school?.code_lengths || {};
    limit = Number(cl.teacher_code_digits) || Number(school?.teacher_code_digits) || 0;
  } catch { limit = 0; }

  // รหัสครู
  if (!teacher.teacher_code) {
    errors.teacher_code = 'กรุณากรอกรหัสประจำตัว';
  } else if (limit > 0 && teacher.teacher_code.length > limit) {
    errors.teacher_code = `รหัสใส่เกินจำนวน (ไม่เกิน ${limit} ตัว)`;
  } else if (existsCode) {
    errors.teacher_code = 'รหัสนี้ถูกใช้แล้ว';
  }

  // คำนำหน้า (ต้องเลือกจากรายการเท่านั้น)
  if (!teacher.prefix) {
    errors.prefix = 'กรุณาเลือกคำนำหน้า';
  } else if (!ALLOWED_PREFIXES.includes(teacher.prefix)) {
    errors.prefix = 'คำนำหน้าไม่ถูกต้อง';
  }

  // ชื่อ–นามสกุล
  if (!teacher.first_name) errors.first_name = 'กรุณากรอกชื่อ';
  if (!teacher.last_name)  errors.last_name  = 'กรุณากรอกนามสกุล';

  // อีเมล
  if (!teacher.email) {
    errors.email = 'กรุณากรอกอีเมล';
  } else {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(teacher.email);
    if (!emailOk) errors.email = 'รูปแบบอีเมลไม่ถูกต้อง';
    else if (existsEmail) errors.email = 'อีเมลนี้ถูกใช้แล้ว';
  }

  // เบอร์โทร (ไม่บังคับ)
  if (teacher.phone && !/^[0-9 -]+$/.test(teacher.phone)) {
    errors.phone = 'เบอร์โทรต้องเป็นตัวเลข ช่องว่าง หรือ - เท่านั้น';
  }

  return errors;
}